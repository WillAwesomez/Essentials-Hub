import csv
import io
from datetime import date


REQUIRED_COLUMNS = {
    "student_id",
    "service_name",
    "usage_date"
}


def validate_csv(contents: bytes):
    try:
        text = contents.decode("utf-8-sig")
    except UnicodeDecodeError:
        return None, ["Unable to read CSV file as UTF-8"]

    reader = csv.DictReader(io.StringIO(text))

    if reader.fieldnames is None:
        return None, ["CSV file does not contain a header"]

    headers = {
        header.strip()
        for header in reader.fieldnames
        if header is not None
    }

    missing_columns = REQUIRED_COLUMNS - headers

    if missing_columns:
        return None, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]

    rows = list(reader)

    if not rows:
        return None, [
            "CSV file must contain at least one data row"
        ]

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_row(
            row,
            row_number,
            errors
        )

    if errors:
        return None, errors

    return rows, []


def validate_row(row, row_number, errors):
    student_id = row.get("student_id", "").strip()
    service_name = row.get("service_name", "").strip()
    usage_date = row.get("usage_date", "").strip()

    if not student_id:
        errors.append(
            f"Row {row_number}: student_id is required"
        )
    else:
        try:
            int(student_id)
        except ValueError:
            errors.append(
                f"Row {row_number}: student_id must be an integer"
            )

    if not service_name:
        errors.append(
            f"Row {row_number}: service_name is required"
        )
    else:
        try:
            str(service_name)
        except ValueError:
            errors.append(
                f"Row {row_number}: service_name must be a string"
            )

    if not usage_date:
        errors.append(
            f"Row {row_number}: usage_date is required"
        )
    else:
        try:
            date.fromisoformat(usage_date)
        except ValueError:
            errors.append(
                f"Row {row_number}: usage_date must use YYYY-MM-DD format"
            )