"""Signature SigV4 : vecteur de référence de la documentation AWS (GET presigned)."""

from datetime import UTC, datetime

from soon_ledger.modules.files.domain import MAX_BYTES, file_problem, presign


def test_presign_vecteur_aws() -> None:
    url = presign(
        "GET",
        endpoint="https://examplebucket.s3.amazonaws.com",
        region="us-east-1",
        bucket="",
        key="test.txt",
        access_key="AKIAIOSFODNN7EXAMPLE",
        secret_key="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",  # clé d'exemple publique AWS
        now=datetime(2013, 5, 24, tzinfo=UTC),
        expires=86400,
    )
    assert url.endswith(
        "X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404"
    )


def test_types_et_taille() -> None:
    assert file_problem("application/pdf", 1000) is None
    assert file_problem("application/x-msdownload", 1000)
    assert file_problem("image/png", MAX_BYTES + 1)


def test_videos_et_audios() -> None:
    assert file_problem("video/mp4", MAX_BYTES + 1) is None  # 100 Mo pour la vidéo
    assert file_problem("video/mp4", 100 * 1024 * 1024 + 1)
    assert file_problem("audio/mpeg", 25 * 1024 * 1024) is None
    assert file_problem("audio/mpeg", 25 * 1024 * 1024 + 1)
