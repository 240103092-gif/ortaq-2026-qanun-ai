from app.security import RateLimiter


def test_rate_limiter_blocks_after_the_limit() -> None:
    limiter = RateLimiter(2)
    assert limiter.allow("127.0.0.1")
    assert limiter.allow("127.0.0.1")
    assert not limiter.allow("127.0.0.1")
    assert limiter.allow("10.0.0.8")
