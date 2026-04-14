// Agar response API konsisten & mudah di-handle frontend
export const createSuccessResponse = <T>(data: T, message: string, statusCode: number = 200) => ({
  success: true,
  message,
  data,
  timestamp: new Date().toISOString(),
});

export const createErrorResponse = (message: string, statusCode: number = 400) => ({
  success: false,
  error: message,
  timestamp: new Date().toISOString(),
});