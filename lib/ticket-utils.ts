export function generateTicketCode(): string {
  const timestamp = Date.now().toString(36)
  const randomStr = Math.random().toString(36).substring(2, 15)
  return `BUS-${timestamp}-${randomStr}`.toUpperCase()
}

export function formatTicketCode(code: string): string {
  // Format: BUS-XXXX-XXXX-XXXX
  return code.replace(/(.{4})/g, "$1-").replace(/-$/, "")
}
