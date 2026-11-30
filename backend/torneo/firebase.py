import json
import logging
import os
import firebase_admin
from firebase_admin import auth, credentials

logger = logging.getLogger(__name__)


def inicializar_firebase():
    """
    Inicializa Firebase Admin SDK a partir de variables de entorno.
    Soporta:
      1. FIREBASE_CREDENTIALS_JSON (JSON en una sola línea)
      2. Variables individuales: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY
    """
    if firebase_admin._apps:
        return firebase_admin.get_app()

    cred = None
    cred_json = os.environ.get("FIREBASE_CREDENTIALS_JSON")

    if cred_json:
        try:
            cert_dict = json.loads(cred_json)
            cred = credentials.Certificate(cert_dict)
        except Exception as exc:
            logger.error("Error al procesar FIREBASE_CREDENTIALS_JSON: %s", exc)
            raise ValueError(f"FIREBASE_CREDENTIALS_JSON contiene un formato inválido: {exc}")
    else:
        project_id = os.environ.get("FIREBASE_PROJECT_ID")
        client_email = os.environ.get("FIREBASE_CLIENT_EMAIL")
        private_key = os.environ.get("FIREBASE_PRIVATE_KEY")

        if project_id and client_email and private_key:
            cert_dict = {
                "type": "service_account",
                "project_id": project_id,
                "private_key": private_key.replace("\\n", "\n"),
                "client_email": client_email,
                "token_uri": "https://oauth2.googleapis.com/token",
            }
            cred = credentials.Certificate(cert_dict)

    if cred:
        return firebase_admin.initialize_app(cred)

    # Intento de inicialización por defecto (ej. en entornos Cloud/GCP) o permitir ejecución local sin romper checks
    try:
        return firebase_admin.initialize_app()
    except Exception:
        logger.warning("Firebase Admin SDK no pudo inicializarse. Faltan variables de entorno de credenciales.")
        return None


def verificar_token(id_token):
    """
    Verifica la firma, expiración y autenticidad del Firebase ID Token.
    Retorna el diccionario con los claims del token decodificado o lanza una excepción.
    """
    app = inicializar_firebase()
    if not app:
        raise ValueError("Firebase no está configurado en el servidor (faltan credenciales en variables de entorno).")

    return auth.verify_id_token(id_token, check_revoked=True, clock_skew_seconds=10)
