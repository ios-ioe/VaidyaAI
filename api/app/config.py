from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parent.parent.parent / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_FILE, env_file_encoding="utf-8", extra="ignore"
    )

    mistral_api_key: str = ""
    mistral_model: str = "mistral-small-latest"

    pinecone_api_key: str = ""
    pinecone_index_name: str = "vaidya-knowledge"

    embedding_model: str = "mistral-embed"

    stt_provider: str = "groq"  # "groq" | "local"
    groq_api_key: str = ""
    whisper_model: str = "whisper-large-v3"
    local_whisper_size: str = "small"

    mistral_api_key: str = ""
    mistral_model: str = "mistral-small-latest"

    max_audio_mb: int = 24  # Groq free tier rejects files > 25 MB
    cors_origins: str = "http://localhost:3000"


settings = Settings()

settings = Settings()
