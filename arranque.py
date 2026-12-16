"""RatingStream — arranque del motor.

El motor de RatingStream (programas y listas de canales) se guarda encriptado en motor.rv. Solo se abre dentro de los
procesos automáticos de GitHub, con la llave secreta del proyecto. Copia, reproducción o uso no autorizados prohibidos.
(c) 2026 RatingStream. Todos los derechos reservados.

Uso:
  python3 arranque.py abrir [carpeta]            abre motor.rv en la carpeta (por omisión: motor)
  python3 arranque.py cerrar <entrada> <salida>  encripta un archivo (registros, informes)
  python3 arranque.py empaquetar <carpeta>       vuelve a armar motor.rv desde una carpeta
"""
import base64, io, os, sys, tarfile
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

AQUI = os.path.dirname(os.path.abspath(__file__))


def _llave(info):
    c = os.environ.get("RS_CLAVE", "").strip()
    if not c:
        sys.exit("falta la llave del proyecto")
    m = base64.urlsafe_b64decode(c + "=" * (-len(c) % 4))
    return HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=info).derive(m)


def _cerrar(datos, info, magia):
    iv = os.urandom(12)
    return magia + iv + AESGCM(_llave(info)).encrypt(iv, datos, None)


def _abrir(b, info, magia):
    if b[:3] != magia:
        sys.exit("archivo con formato desconocido")
    return AESGCM(_llave(info)).decrypt(b[3:15], b[15:], None)


def abrir(destino="motor"):
    crudo = _abrir(open(os.path.join(AQUI, "motor.rv"), "rb").read(), b"rs-motor", b"RM1")
    with tarfile.open(fileobj=io.BytesIO(crudo), mode="r:gz") as t:
        t.extractall(destino, filter="data")
    print("motor listo")


def empaquetar(carpeta):
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as t:
        for raiz, dirs, archivos in os.walk(carpeta):
            dirs[:] = sorted(d for d in dirs if d not in ("__pycache__", ".git"))
            for a in sorted(archivos):
                if a.endswith(".pyc"):
                    continue
                p = os.path.join(raiz, a)
                ti = t.gettarinfo(p, os.path.relpath(p, carpeta))
                ti.mtime, ti.uid, ti.gid, ti.uname, ti.gname = 0, 0, 0, "", ""
                with open(p, "rb") as f:
                    t.addfile(ti, f)
    open(os.path.join(AQUI, "motor.rv"), "wb").write(_cerrar(buf.getvalue(), b"rs-motor", b"RM1"))
    print("motor.rv armado")


def cerrar(entrada, salida):
    datos = open(entrada, "rb").read() if os.path.exists(entrada) else b"(sin registro)"
    open(salida, "wb").write(_cerrar(datos, b"rs-registro", b"RG1"))


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["abrir"]: abrir(*a[1:2])
    elif a[:1] == ["cerrar"] and len(a) == 3: cerrar(a[1], a[2])
    elif a[:1] == ["empaquetar"] and len(a) == 2: empaquetar(a[1])
    else: sys.exit(__doc__)
