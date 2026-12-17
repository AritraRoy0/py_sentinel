from dataclasses import asdict

from rest_framework import status
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from .report import build_report, load_scan
from .services import run_scan
from .validation import validate_upload


@api_view(["GET"])
def health(request):
    return Response({"status": "ok"})


@api_view(["POST"])
@parser_classes([MultiPartParser])
def create_scan(request):
    errors, files = validate_upload(request.FILES.getlist("files"))
    if errors:
        return Response({"errors": [asdict(error) for error in errors]}, status=status.HTTP_400_BAD_REQUEST)

    scan = run_scan(files)
    return Response({"scan_id": str(scan.scan_id)}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def get_scan(request, scan_id):
    scan = load_scan(scan_id)
    if scan is None:
        return Response(
            {"error": "This report does not exist or has expired. Reports are kept for 30 days."},
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response(build_report(scan))
