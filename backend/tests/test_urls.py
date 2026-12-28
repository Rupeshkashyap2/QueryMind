from app.database.urls import is_local, postgres_url


def test_hosted_addresses_use_our_driver():
    for scheme in ("postgres", "postgresql", "postgresql+psycopg"):
        url = postgres_url(f"{scheme}://u:p@db.example.com/shop_demo")
        assert url.drivername == "postgresql+psycopg"
    assert not is_local(url.host)
    assert is_local("localhost")
