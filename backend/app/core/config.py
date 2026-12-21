from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TaskFlowX"
    app_env: str = "development"
    secret_key: str = "development-only-change-this-secret"
    database_url: str = "sqlite:///./taskflowx.db"
    redis_url: str = "redis://localhost:6379/0"
    frontend_origin: str = "http://localhost:5173"
    access_token_expire_minutes: int = 30
    demo_mode_enabled: bool = True
    log_level: str = "INFO"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
