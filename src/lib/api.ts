const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class ApiClient {
  private getHeaders(customHeaders: Record<string, string> = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('passpayback_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const headers = this.getHeaders(
      (options.headers as Record<string, string>) || {},
    );

    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage =
        data.message || data.error || `Erreur serveur (${response.status})`;
      throw new Error(
        Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage,
      );
    }

    return data as T;
  }

  // ==========================================
  // AUTHENTIFICATION
  // ==========================================
  async signup(data: { email: string; password: string; username: string }) {
    return this.request<{
      message: string;
      user: any;
    }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }) {
    return this.request<{
      message: string;
      user: any;
      session: {
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
        tokenType: string;
      };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMe() {
    return this.request<any>('/auth/me', {
      method: 'GET',
    });
  }

  // ==========================================
  // CATALOGUE SERVICES & PLANS
  // ==========================================
  async getServices() {
    return this.request<any[]>('/services', {
      method: 'GET',
    });
  }

  async getServiceBySlug(slug: string) {
    return this.request<any>(`/services/${slug}`, {
      method: 'GET',
    });
  }

  // ==========================================
  // PORTEFEUILLE (WALLET)
  // ==========================================
  async getMyWallet() {
    return this.request<{
      id: number;
      userId: number;
      currency: string;
      balance: number;
      transactions: any[];
    }>('/wallet/me', {
      method: 'GET',
    });
  }

  async getMyTransactions(limit = 20, offset = 0) {
    return this.request<{
      total: number;
      limit: number;
      offset: number;
      transactions: any[];
    }>(`/wallet/transactions?limit=${limit}&offset=${offset}`, {
      method: 'GET',
    });
  }

  // ==========================================
  // COMMANDES (ORDERS)
  // ==========================================
  async createOrder(planId: number) {
    return this.request<{
      message: string;
      order: any;
    }>('/orders', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    });
  }

  async getMyOrders() {
    return this.request<any[]>('/orders', {
      method: 'GET',
    });
  }

  // ==========================================
  // PAIEMENT & RECHARGE MAISHAPAY
  // ==========================================
  async initiateDeposit(data: {
    amount: number;
    phone: string;
    currency?: 'USD' | 'CDF';
    channel?: string;
    provider?: string;
    description?: string;
  }) {
    return this.request<{
      message: string;
      depositRequest: any;
      maishapayResponse: {
        success: boolean;
        transactionId: string;
        paymentUrl?: string;
        status: string;
        raw?: any;
      };
    }>('/maishapay/deposit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyDeposit(reference: string) {
    return this.request<{
      reference: string;
      status: string;
      amount: number;
      currency: string;
      isPaid: boolean;
      raw?: any;
    }>(`/maishapay/verify/${reference}`, {
      method: 'GET',
    });
  }

  async getMyDeposits() {
    return this.request<any[]>('/maishapay/deposits', {
      method: 'GET',
    });
  }
}

export const api = new ApiClient();
