"""Unterschreibt die fertige App. Der Schlüssel wird jedes Mal aus dem GitHub-Secret SIGNIER_PASSWORT berechnet und nirgends gespeichert.
Gleiches Passwort = gleicher Schlüssel. Geht das Passwort verloren, sind keine Updates mehr möglich.
Aufruf: python signieren.py <apksigner> <zipalign> <roh.apk> <fertig.apk>"""
import datetime, hashlib, os, pathlib, secrets, subprocess, sys, tempfile
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.serialization import pkcs12

passwort = os.environ.get('SIGNIER_PASSWORT', '').strip()
if len(passwort) < 18: sys.exit('Das Secret SIGNIER_PASSWORT fehlt oder ist kürzer als 18 Zeichen.')
ORDNUNG = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551
zahl = int.from_bytes(hashlib.scrypt(passwort.encode(), salt=b'plantdaddy-android-signatur-1', n=2**17, r=8, p=1, maxmem=2**28, dklen=48), 'big') % (ORDNUNG - 1) + 1
schluessel = ec.derive_private_key(zahl, ec.SECP256R1())
name = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, 'Plant Daddy')])
# Alles am Zertifikat ist fest, auch die Unterschrift, sonst hielte Android jede Fassung für eine fremde App.
zertifikat = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(schluessel.public_key()).serial_number(1)
  .not_valid_before(datetime.datetime(2026, 1, 1)).not_valid_after(datetime.datetime(2126, 1, 1)).sign(schluessel, hashes.SHA256(), ecdsa_deterministic=True))
abdruck = zertifikat.fingerprint(hashes.SHA256()).hex()
bekannt = pathlib.Path(__file__).with_name('zertifikat.sha256')
if bekannt.exists() and bekannt.read_text().strip() != abdruck: sys.exit('SIGNIER_PASSWORT ist ein anderes als bei den bisherigen Fassungen. Das alte Passwort wieder eintragen.')
apksigner, zipalign, roh, fertig = sys.argv[1:]
with tempfile.TemporaryDirectory() as o:
  geheim, lager, gerade = secrets.token_hex(24), pathlib.Path(o, 'lager.p12'), str(pathlib.Path(o, 'gerade.apk'))
  lager.write_bytes(pkcs12.serialize_key_and_certificates(b'plantdaddy', schluessel, zertifikat, None, serialization.BestAvailableEncryption(geheim.encode())))
  subprocess.run([zipalign, '-f', '-p', '4', roh, gerade], check=True)
  subprocess.run([apksigner, 'sign', '--ks', str(lager), '--ks-type', 'PKCS12', '--ks-pass', 'env:LAGER_GEHEIM', '--ks-key-alias', 'plantdaddy', '--out', fertig, gerade], check=True, env={**os.environ, 'LAGER_GEHEIM': geheim})
subprocess.run([apksigner, 'verify', '--min-sdk-version', '26', fertig], check=True)
print('Fingerabdruck', abdruck)
