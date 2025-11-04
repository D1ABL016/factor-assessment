const Lead = require('../models/lead');
const { sendSuccess } = require('../utils/response');
const { ValidationError, NotFoundError } = require('../utils/errors');

const leadController = {
  // Submit a form (create unclaimed lead)
  async submit(req, res, next) {
    const { name, email, phone_number, course_interest } = req.body;

    // Create lead with user_id as null (unclaimed)
    const lead = await Lead.create({
      client_name: name,
      client_email: email,
      phone_number: phone_number.toString(),
      course_interest: course_interest || null,
    });

    sendSuccess(res, {
      lead: {
        id: lead.id,
        client_name: lead.client_name,
        client_email: lead.client_email,
        phone_number: lead.phone_number,
        course_interest: lead.course_interest,
      },
    }, 'Form submitted successfully', 201);
  },

  // Get all unclaimed leads
  async getLeads(req, res, next) {
    const leads = await Lead.findUnclaimed();

    sendSuccess(res, {
      count: leads.length,
      leads: leads.map(lead => ({
        id: lead.id,
        client_name: lead.client_name,
        client_email: lead.client_email,
        phone_number: lead.phone_number,
        course_interest: lead.course_interest,
        created_at: lead.created_at,
      })),
    }, 'Unclaimed leads retrieved successfully');
  },

  // Get all leads for logged in user
  async getMyLeads(req, res, next) {
    const userId = req.userId;
    const leads = await Lead.findByUserId(userId);

    sendSuccess(res, {
      count: leads.length,
      leads: leads.map(lead => ({
        id: lead.id,
        client_name: lead.client_name,
        client_email: lead.client_email,
        phone_number: lead.phone_number,
        course_interest: lead.course_interest,
        created_at: lead.created_at,
      })),
    }, 'Your leads retrieved successfully');
  },

  // Claim a lead
  async claim(req, res, next) {
    const { lead_id } = req.body;
    const userId = req.userId;

    // Check if lead exists
    const lead = await Lead.findById(lead_id);
    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    // Check if lead is already claimed
    if (lead.user_id !== null) {
      throw new ValidationError('Lead is already claimed');
    }

    // Claim the lead
    const claimedLead = await Lead.claim(lead_id, userId);

    sendSuccess(res, {
      lead: {
        id: claimedLead.id,
        client_name: claimedLead.client_name,
        client_email: claimedLead.client_email,
        phone_number: claimedLead.phone_number,
        course_interest: claimedLead.course_interest,
        user_id: claimedLead.user_id,
        created_at: claimedLead.created_at,
      },
    }, 'Lead claimed successfully');
  },
};

module.exports = leadController;

