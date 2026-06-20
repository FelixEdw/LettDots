export const validateRegister = (req, res, next) => {
  const { email, password, fullName, birthPlace, birthDate, domicile } = req.body;

  if (!email || !password || !fullName || !birthPlace || !birthDate || !domicile) {
    return res.status(400).json({ error: 'Semua kolom pendaftaran harus diisi.' });
  }

  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Format email tidak valid.' });
  }

  
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password harus minimal 8 karakter.' });
  }

  const hasLetters = /[a-zA-Z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  if (!hasLetters || !hasNumbers) {
    return res.status(400).json({ error: 'Password harus terdiri dari kombinasi huruf dan angka.' });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan password harus diisi.' });
  }

  
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password harus minimal 8 karakter.' });
  }

  const hasLetters = /[a-zA-Z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  if (!hasLetters || !hasNumbers) {
    return res.status(400).json({ error: 'Password harus terdiri dari kombinasi huruf dan angka.' });
  }

  next();
};
