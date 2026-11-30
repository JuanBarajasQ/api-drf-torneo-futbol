from rest_framework import permissions


class EsPropietarioOReadOnly(permissions.BasePermission):
    """
    Permiso por propietario:
    - Lectura (GET, HEAD, OPTIONS): Pública (200 sin autenticación).
    - Creación (POST a lista): Requiere usuario autenticado (401 si no hay token).
    - Modificación / Eliminación / Acciones de detalle (PATCH, PUT, DELETE, POST a detalle):
      Requiere usuario autenticado (401) y ser el creador del registro (obj.creado_por == request.user).
      Si no es el creador, responde 403 con mensaje en español.
    """
    message = "No tienes permiso para modificar o realizar acciones sobre un registro que no te pertenece."

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        if not request.user or not request.user.is_authenticated:
            return False

        return getattr(obj, "creado_por", None) == request.user
