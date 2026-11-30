import logging
from django.contrib.auth import get_user_model
from rest_framework import authentication, exceptions

from .firebase import verificar_token

logger = logging.getLogger(__name__)
User = get_user_model()


class FirebaseAuthentication(authentication.BaseAuthentication):
    """
    Autenticación mediante Firebase ID Token en el encabezado:
        Authorization: Bearer <token>
    """
    keyword = "Bearer"

    def authenticate(self, request):
        auth_header = authentication.get_authorization_header(request).split()

        if not auth_header:
            # Si no hay encabezado Authorization, no autentica en esta clase (pasa a Session o AnonymousUser)
            return None

        if auth_header[0].decode("utf-8").lower() != self.keyword.lower():
            raise exceptions.AuthenticationFailed("Encabezado de autorización inválido. Debe comenzar con 'Bearer'.")

        if len(auth_header) == 1:
            raise exceptions.AuthenticationFailed("Token no suministrado en el encabezado de autorización.")
        elif len(auth_header) > 2:
            raise exceptions.AuthenticationFailed("Encabezado de autorización no debe contener espacios adicionales.")

        token = auth_header[1].decode("utf-8")

        try:
            decoded_token = verificar_token(token)
        except Exception as exc:
            logger.warning("Fallo en verificación de Firebase ID Token: %s", exc)
            print("Error Firebase:", repr(e))
            raise exceptions.AuthenticationFailed("Token de autenticación inválido, expirado o revocado.")

        uid = decoded_token.get("uid")
        if not uid:
            raise exceptions.AuthenticationFailed("El token verificado no contiene un identificador 'uid'.")

        email = decoded_token.get("email") or f"{uid}@firebase.user"
        nombre = decoded_token.get("name") or ""

        # Obtener o crear el usuario de Django basado en uid y email
        user, created = User.objects.get_or_create(
            username=uid,
            defaults={
                "email": email,
                "first_name": nombre[:150],
            },
        )

        # Actualizar datos si cambiaron en Firebase
        modificado = False
        if created:
            user.set_unusable_password()
            modificado = True
        else:
            if email and user.email != email:
                user.email = email
                modificado = True
            if nombre and user.first_name != nombre[:150]:
                user.first_name = nombre[:150]
                modificado = True

        if modificado:
            user.save()

        return (user, decoded_token)

    def authenticate_header(self, request):
        return self.keyword
