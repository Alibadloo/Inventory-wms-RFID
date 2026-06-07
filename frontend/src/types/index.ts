export type UserRole = 'administrator'|'warehouse_manager'|'receiving_operator'|'shipping_operator'|'rfid_supervisor'|'security_officer'|'auditor'|'read_only'

export interface User {
  id: string; username: string; full_name: string; email: string; role: UserRole; is_active: boolean; warehouse_id?: string; last_login?: string;
}
export interface Warehouse {
  id: string; name: string; code: string; location?: string; address?: string; is_active: boolean; created_at: string;
}
export interface Zone {
  id: string; warehouse_id: string; name: string; code: string; zone_type: string; is_active: boolean;
}
export interface RFIDReader {
  id: string; warehouse_id: string; zone_id?: string; name: string; ip_address: string; port: number; brand?: string; model?: string; protocol: string; antenna_count: number; rssi_min: number; rssi_max: number; dedup_seconds: number; status: 'online'|'offline'|'error'|'maintenance'; last_seen?: string;
}
export interface Product {
  id: string; name: string; model?: string; sku?: string; barcode?: string; unit: string; is_active: boolean;
}
export interface InventoryItem {
  id: string; product_id: string; warehouse_id: string; serial_number?: string; status: string; received_at: string;
}
export type PermitStatus = 'draft'|'pending'|'approved'|'in_progress'|'completed'|'cancelled'
export interface InboundPermit {
  id: string; permit_number: string; warehouse_id: string; status: PermitStatus; permit_date: string; supplier?: string; bill_of_lading?: string; truck_number?: string; driver_name?: string; customs_declaration?: string; dynamic_fields: Record<string,any>; notes?: string; created_at: string;
}
export interface OutboundPermit {
  id: string; permit_number: string; warehouse_id: string; status: PermitStatus; permit_date: string; customer_name?: string; destination?: string; vehicle_plate?: string; dynamic_fields: Record<string,any>; created_at: string;
}
export interface Alert {
  id: string; alert_type: string; severity: string; title: string; message?: string; is_read: boolean; created_at: string;
}
export interface DashboardData {
  inventory: { total: number; in_stock: number; reserved: number; shipped: number };
  readers: { online: number; offline: number; total: number };
  alerts: { unread: number };
  permits: { active_inbound: number; active_outbound: number };
}
export interface ZebraPrinter {
  id: string; name: string; ip_address: string; status: string;
}
