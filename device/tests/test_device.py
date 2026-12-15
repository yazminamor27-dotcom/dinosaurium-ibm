import wave
from pathlib import Path

from dinodevice.audio import Player, make_tone
from dinodevice.battery import voltage_to_percent
from dinodevice.config import load_settings
from dinodevice.main import Device


class FakeApi:
    def __init__(self, states):
        self.states = list(states)

    def is_online(self):
        return self.states.pop(0)


class FakePlayer:
    def __init__(self):
        self.played = []

    def play(self, name):
        self.played.append(name)
        return True


class FakeBattery:
    def __init__(self, values):
        self.values = list(values)

    def percent(self):
        return self.values.pop(0)


def make_device(tmp_path, states, battery, monkeypatch):
    monkeypatch.setenv("POLL_INTERVAL", "60")
    monkeypatch.setenv("LOW_BATTERY_INTERVAL", "300")
    monkeypatch.setenv("LOW_BATTERY_PERCENT", "20")
    settings = load_settings(env_file=tmp_path / "missing.env")
    player = FakePlayer()
    return Device(settings, FakeApi(states), player, FakeBattery(battery)), player


def test_sound_only_on_changes(tmp_path, monkeypatch):
    dev, player = make_device(tmp_path, [True, True, False, False, True], [None] * 5, monkeypatch)
    for _ in range(5):
        dev.tick()
    assert player.played == ["offline", "online"]


def test_offline_at_start_warns(tmp_path, monkeypatch):
    dev, player = make_device(tmp_path, [False], [None], monkeypatch)
    dev.tick()
    assert player.played == ["offline"]


def test_low_battery_slows_polling_and_warns_once(tmp_path, monkeypatch):
    dev, player = make_device(tmp_path, [True] * 4, [80, 15, 10, 50], monkeypatch)
    intervals = [dev.tick() for _ in range(4)]
    assert intervals == [60, 300, 300, 60]
    assert player.played.count("low_battery") == 1


def test_voltage_to_percent():
    assert voltage_to_percent(4.2) == 100
    assert voltage_to_percent(3.0) == 0
    assert voltage_to_percent(3.6) == 50
    assert voltage_to_percent(5.0) == 100


def test_make_tone(tmp_path):
    path = make_tone(tmp_path / "t.wav", duration=0.1)
    with wave.open(str(path)) as w:
        assert w.getnchannels() == 1
        assert w.getnframes() == int(22050 * 0.1)


def test_custom_sound_preferred(tmp_path):
    (tmp_path / "online.wav").write_bytes(b"x")
    p = Player(tmp_path)
    assert p.resolve("online") == tmp_path / "online.wav"
    assert p.resolve("offline").parent != tmp_path


def test_api_client_against_live_shape(monkeypatch):
    import io
    import json

    from dinodevice import api

    payload = json.dumps({"status": "ok"}).encode()

    class Resp(io.BytesIO):
        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

    monkeypatch.setattr(api.urllib.request, "urlopen", lambda req, timeout: Resp(payload))
    assert api.ApiClient("http://x").is_online() is True

    def boom(req, timeout):
        raise api.urllib.error.URLError("sin red")

    monkeypatch.setattr(api.urllib.request, "urlopen", boom)
    assert api.ApiClient("http://x").is_online() is False
