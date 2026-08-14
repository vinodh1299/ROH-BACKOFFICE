const Contact = require('../models/contactModel');
const sendMail = require('../utils/mailer');


// Page: Get all contacts for admin view
exports.getAllContactsPage = async (req, res, next) => {
  try {
    const contacts = await Contact.getAll();
    
    res.render('contacts/index', {
      title: 'Contacts',
      contacts: contacts,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    req.flash('error', 'Error retrieving contacts');
    res.redirect('/dashboard');
  }
};

// Page: Delete contact
exports.deleteContactPage = async (req, res, next) => {
  try {
    const deleted = await Contact.delete(req.params.id);
    
    if (!deleted) {
      req.flash('error', 'Contact not found');
    } else {
      req.flash('success', 'Contact deleted successfully');
    }
    
    res.redirect('/contacts');
  } catch (error) {
    req.flash('error', 'Error deleting contact');
    res.redirect('/contacts');
  }
};

// Helper function to get recipient email based on location preference
function getStaffRecipientByLocation(locationPreference) {
  if (!locationPreference) return 'keziah.george@acaindia.org';
  const loc = locationPreference.toString().toLowerCase();
  if (loc.includes('hosur')) {
    return 'suganya.k@acaindia.org';
  }
  // Default for Bangalore / Bengaluru or others
  return 'keziah.george@acaindia.org';
}

// API: Create a new contact
exports.createContact = async (req, res, next) => {
  try {
    const { name, age, dob, phone1, phone2, email, address, diagnosis, locationPreference, location_preference, reports } = req.body;

    // Validation
    if (!name || !age || !dob || !phone1 || !address) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    const locPref = locationPreference || location_preference || null;

    // Save to DB first to generate the contact ID
    const newContact = await Contact.create({
      name,
      age,
      dob,
      phone1,
      phone2,
      email,
      address,
      diagnosis,
      locationPreference: locPref,
      reports
    });

    // Format reports for email summary
    let reportsSummary = '-';
    if (reports && Array.isArray(reports) && reports.length > 0) {
      reportsSummary = reports.map(r => `${r.name || 'File'} (${r.type || 'Attachment'}, ${r.size ? Math.round(r.size / 1024) + ' KB' : 'N/A'})`).join('<br>');
    } else if (typeof reports === 'string') {
      reportsSummary = 'Attached';
    }

    // Determine staff recipient based on location preference
    const staffRecipient = getStaffRecipientByLocation(locPref);
    const enquiryDetailsUrl = `https://rohautism.org/enquiry-details?id=${newContact.id}`;

    // 1. Send Notification Email to Staff Recipient
    try {
      await sendMail({
        to: staffRecipient,
        subject: 'New Contact Form Submission',
        html: `
          <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #4F46E5;">New Enquiry Received</h2>
            <p>A new enquiry form has been submitted on the website. Details below:</p>
            <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse; border-color: #ddd;">
              <tr><td><strong>Enquiry ID</strong></td><td>#${newContact.id}</td></tr>
              <tr><td><strong>Name</strong></td><td>${name}</td></tr>
              <tr><td><strong>Age</strong></td><td>${age}</td></tr>
              <tr><td><strong>DOB</strong></td><td>${dob}</td></tr>
              <tr><td><strong>Phone 1</strong></td><td>${phone1}</td></tr>
              <tr><td><strong>Phone 2</strong></td><td>${phone2 || '-'}</td></tr>
              <tr><td><strong>Email</strong></td><td>${email || '-'}</td></tr>
              <tr><td><strong>Address</strong></td><td>${address}</td></tr>
              <tr><td><strong>Diagnosis</strong></td><td>${diagnosis || '-'}</td></tr>
              <tr><td><strong>Location Preference</strong></td><td>${locPref || '-'}</td></tr>
              <tr><td><strong>Reports</strong></td><td>${reportsSummary}</td></tr>
            </table>
            <div style="margin-top: 25px; text-align: center;">
              <a href="${enquiryDetailsUrl}" 
                 style="background-color: #4F46E5; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                View Form
              </a>
            </div>
          </div>
        `
      });
    } catch (emailErr) {
      console.error('Failed to send staff notification email:', emailErr);
    }

    // 2. Send Acknowledgement Email to Parent / Submitter
    if (email) {
      try {
        await sendMail({
          to: email,
          subject: 'Enquiry Received - Ray of Hope',
          html: `
            <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; line-height: 1.6;">
              <h2 style="color: #4F46E5;">Ray of Hope Autism Organization</h2>
              <p>Dear Parent / Guardian,</p>
              <p>We have received your enquiry form. Our team will contact you shortly.</p>
              <p>Thank you for reaching out to us.</p>
              <br>
              <p>Warm regards,<br><strong>Ray of Hope Team</strong></p>
            </div>
          `
        });
      } catch (ackErr) {
        console.error('Failed to send parent acknowledgement email:', ackErr);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Contact created and notification emails sent successfully',
      data: newContact
    });

  } catch (error) {
    next(error);
  }
};

// API: Get all contacts
exports.getAllContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.getAll();
    
    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
};

// API: Get contact by ID
exports.getContactById = async (req, res, next) => {
  try {
    const contact = await Contact.getById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    next(error);
  }
};

// API: Delete contact by ID
exports.deleteContact = async (req, res, next) => {
  try {
    const deleted = await Contact.delete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};