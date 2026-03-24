import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

// ─── BloodType map ───────────────────────────────
export const BLOOD_TYPES = {
  0: 'A+', 1: 'A-', 2: 'B+', 3: 'B-',
  4: 'AB+', 5: 'AB-', 6: 'O+', 7: 'O-',
};

export const BLOOD_TYPE_OPTIONS = [
  { value: 0, label: 'A+' }, { value: 1, label: 'A-' },
  { value: 2, label: 'B+' }, { value: 3, label: 'B-' },
  { value: 4, label: 'AB+' }, { value: 5, label: 'AB-' },
  { value: 6, label: 'O+' }, { value: 7, label: 'O-' },
];

// ─── Role map ────────────────────────────────────
export const ROLE_LABELS = {
  Admin: 'أدمن',
  Donor: 'متبرع',
  Receiver: 'محتاج دم',
};

export const ROLE_ICONS = {
  Admin: '⚡',
  Donor: '🩸',
  Receiver: '🏥',
};

// ─── Status maps ─────────────────────────────────
export const REQUEST_STATUS = {
  0: { label: 'قيد الانتظار', cls: 'b-y' },
  1: { label: 'موافق عليه',  cls: 'b-g' },
  2: { label: 'مرفوض',       cls: 'b-r' },
  3: { label: 'مكتمل',       cls: 'b-b' },
};

export const DONATION_STATUS = {
  0: { label: 'قيد الانتظار', cls: 'b-y' },
  1: { label: 'موافق عليه',  cls: 'b-g' },
  2: { label: 'مرفوض',       cls: 'b-r' },
};

export const DONATION_TYPE = {
  0: 'دم كامل',
  1: 'بلازما',
};

// ─── Helper — fetch profile ───────────────────────
async function fetchProfile(token) {
  try {
    const res = await fetch('https://localhost:7085/api/profile', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ─── Provider ────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  // جيب الـ profilePicture لما الـ app يفتح وفيه user مسجّل
  useEffect(() => {
    if (!user?.token) return;
    fetchProfile(user.token).then(data => {
      if (!data) return;
      const updated = {
        ...user,
        fullName:       data.fullName       ?? user.fullName,
        profilePicture: data.profilePicture ?? null,
        bloodType:      data.bloodType      ?? user.bloodType,
      };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
    });
  }, []);

  // ── login (sync) ─────────────────────────────────
  const login = useCallback((token) => {
    const decoded = jwtDecode(token);

    const role      = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    const userId    = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    const email     = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'];
    const fullName  = decoded['fullName'];
    const bloodType = decoded['bloodType'];

    const userData = { userId, email, fullName, role, bloodType, token, profilePicture: null };

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);

    // جيب الـ profilePicture في الـ background بعد الـ login
    fetchProfile(token).then(data => {
      if (!data) return;
      const updated = { ...userData, profilePicture: data.profilePicture ?? null };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
    });

    return role;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const updateUser = useCallback((newData) => {
    const updated = { ...user, ...newData };
    localStorage.setItem('user', JSON.stringify(updated));
    setUser(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────
export function useAuth() {
  return useContext(AuthContext);
}