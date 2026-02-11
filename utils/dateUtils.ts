
export const getGregorianDate = () => {
  return new Intl.DateTimeFormat('ar-MA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
};

export const getHijriDate = (offsetDays: number = 0) => {
  const date = new Date();
  if (offsetDays !== 0) {
    date.setDate(date.getDate() + offsetDays);
  }
  // Using Umm al-Qura calendar for high accuracy in Arabic regions
  return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-uma', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
};

export const calculateAge = (birthDate: string): number => {
  if (!birthDate) return 0;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age > 0 ? age : 0;
};

export const getHajjCountdown = () => {
  // Target: 9 Dhu al-Hijjah 1447 AH ≈ May 25, 2026
  const hajjDate = new Date('2026-05-25T00:00:00');
  const now = new Date();
  const diff = hajjDate.getTime() - now.getTime();

  if (diff <= 0) return { months: 0, days: 0 };

  const totalDays = Math.floor(diff / (1000 * 60 * 60 * 24));
  const months = Math.floor(totalDays / 30.44);
  const days = Math.floor(totalDays % 30.44);

  return { months, days };
};
