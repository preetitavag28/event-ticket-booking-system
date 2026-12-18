from app.config import Settings


def test_settings_load_database_url():
    settings = Settings(
        database_url="postgresql+psycopg://user:password@localhost/testdb",
        secret_key="test-secret-key",
    )

    assert settings.database_url.startswith("postgresql+psycopg://")
    assert settings.secret_key == "test-secret-key"