// Middleware to validate contact data
exports.validateContact = (req, res, next) => {
  const { name, age, dob, phone1, address } = req.body;
  const errors = [];

  if (!name || name.trim().length === 0) {
    errors.push('Name is required');
  }

  if (!age || isNaN(age) || age < 0 || age > 120) {
    errors.push('Valid age is required');
  }

  if (!dob || !isValidDate(dob)) {
    errors.push('Valid date of birth is required');
  }

  if (!phone1 || phone1.trim().length < 10) {
    errors.push('Valid phone number is required');
  }

  if (!address || address.trim().length === 0) {
    errors.push('Address is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Helper function to validate date
function isValidDate(dateString) {
  const regex = /^\d{2}\/\d{2}\/\d{4}$/;
  if (!dateString.match(regex)) return false;
  
  const parts = dateString.split('/');
  const day = parseInt(parts[1], 10);
  const month = parseInt(parts[0], 10);
  const year = parseInt(parts[2], 10);
  
  if (year < 1000 || year > 3000 || month === 0 || month > 12) return false;
  
  const monthLength = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  
  // Adjust for leap years
  if (year % 400 === 0 || (year % 100 !== 0 && year % 4 === 0)) {
    monthLength[1] = 29;
  }
  
  return day > 0 && day <= monthLength[month - 1];
}