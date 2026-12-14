from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Dinosaurium IBM API"
    app_version: str = "0.1.0"
    environment: str = "development"
    # Orígenes permitidos para el frontend (separados por coma en .env)
    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "https://dinosaurium-ibm.vercel.app,"
        "https://yazminamor27-dotcom.github.io"
    )

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
