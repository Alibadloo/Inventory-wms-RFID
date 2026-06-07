import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional
import io
import logging

logger = logging.getLogger(__name__)

SYSTEM_FIELDS = [
    {"key": "product_name", "label": "نام کالا", "required": True},
    {"key": "model", "label": "مدل", "required": False},
    {"key": "serial_number", "label": "سریال", "required": False},
    {"key": "barcode", "label": "بارکد", "required": False},
    {"key": "quantity", "label": "تعداد", "required": True},
    {"key": "unit", "label": "واحد", "required": False},
    {"key": "customs_code", "label": "کد گمرکی", "required": False},
    {"key": "origin_country", "label": "کشور مبدا", "required": False},
    {"key": "weight", "label": "وزن", "required": False},
    {"key": "customs_declaration", "label": "اظهارنامه", "required": False},
    {"key": "lot_number", "label": "شماره لات", "required": False},
]

class CustomsFileService:
    async def analyze_file(self, file_content: bytes, filename: str) -> Dict[str, Any]:
        try:
            if filename.endswith('.xlsx') or filename.endswith('.xls'):
                df = pd.read_excel(io.BytesIO(file_content))
            else:
                df = pd.read_csv(io.BytesIO(file_content), encoding='utf-8-sig')

            columns_info = []
            for col in df.columns:
                sample = df[col].dropna().head(3).tolist()
                dtype = self._detect_dtype(df[col])
                suggested = self._suggest_mapping(col)
                columns_info.append({
                    "original_name": col,
                    "detected_type": dtype,
                    "sample_values": [str(s) for s in sample],
                    "null_count": int(df[col].isna().sum()),
                    "suggested_field": suggested,
                    "is_complete": df[col].isna().sum() == 0,
                })

            return {
                "total_rows": len(df),
                "total_columns": len(df.columns),
                "columns": columns_info,
                "system_fields": SYSTEM_FIELDS,
                "preview": df.head(5).fillna("").to_dict(orient="records"),
            }
        except Exception as e:
            logger.error(f"File analysis error: {e}")
            raise ValueError(f"خطا در تحلیل فایل: {str(e)}")

    def _detect_dtype(self, series: pd.Series) -> str:
        if pd.api.types.is_integer_dtype(series):
            return "integer"
        if pd.api.types.is_float_dtype(series):
            return "float"
        if pd.api.types.is_datetime64_any_dtype(series):
            return "date"
        sample = series.dropna().astype(str)
        if sample.str.match(r'^\d{4}-\d{2}-\d{2}').any():
            return "date"
        if sample.str.match(r'^\d+\.?\d*$').all() and len(sample) > 0:
            return "number"
        return "text"

    def _suggest_mapping(self, col_name: str) -> Optional[str]:
        col_lower = col_name.lower().strip()
        mappings = {
            "name": "product_name", "نام": "product_name", "description": "product_name",
            "model": "model", "مدل": "model",
            "serial": "serial_number", "سریال": "serial_number", "s/n": "serial_number",
            "barcode": "barcode", "بارکد": "barcode",
            "qty": "quantity", "quantity": "quantity", "تعداد": "quantity",
            "unit": "unit", "واحد": "unit",
            "hs": "customs_code", "tariff": "customs_code", "کد": "customs_code",
            "country": "origin_country", "origin": "origin_country", "مبدا": "origin_country",
            "weight": "weight", "وزن": "weight",
            "lot": "lot_number",
        }
        for key, value in mappings.items():
            if key in col_lower:
                return value
        return None

    async def apply_mapping(
        self, file_content: bytes, filename: str, mapping: Dict[str, str]
    ) -> List[Dict[str, Any]]:
        if filename.endswith('.xlsx') or filename.endswith('.xls'):
            df = pd.read_excel(io.BytesIO(file_content))
        else:
            df = pd.read_csv(io.BytesIO(file_content), encoding='utf-8-sig')

        items = []
        for _, row in df.iterrows():
            item = {}
            for source_col, target_field in mapping.items():
                if source_col in df.columns:
                    val = row[source_col]
                    item[target_field] = None if pd.isna(val) else val
            items.append(item)
        return items

customs_file_service = CustomsFileService()
