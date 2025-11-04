const Lead = require('../models/lead');
const { sendSuccess } = require('../utils/response');
const { ValidationError, NotFoundError, DatabaseError } = require('../utils/errors');

const leadController = {
  // Submit a form (create unclaimed lead)
  async submit(req, res, next) {
    try {
      const { name, email, phone_number, course_interest } = req.body;

      // Create lead with user_id as null (unclaimed)
      let lead;
      try {
        lead = await Lead.create({
          client_name: name,
          client_email: email,
          phone_number: phone_number.toString(),
          course_interest: course_interest || null,
        });
      } catch (error) {
        // Handle database constraint errors
        if (error.code === '23502') {
          throw new ValidationError(
            'One or more required fields are missing. Please ensure all required fields (name, email, phone_number) are provided.',
            [{
              field: error.column || 'field',
              message: `The field '${error.column}' is required and cannot be empty`,
            }]
          );
        }
        throw new DatabaseError('Failed to submit your form. Please check your input and try again. If the problem persists, contact support.');
      }

      sendSuccess(res, {
        lead: {
          id: lead.id,
          client_name: lead.client_name,
          client_email: lead.client_email,
          phone_number: lead.phone_number,
          course_interest: lead.course_interest,
        },
      }, 'Form submitted successfully', 201);
    } catch (error) {
      // Re-throw custom errors as-is
      if (error.statusCode) {
        throw error;
      }
      // Wrap unexpected errors
      throw new DatabaseError('An error occurred while submitting your form. Please try again later or contact support if the problem persists.');
    }
  },

  // Get all unclaimed leads
  async getLeads(req, res, next) {
    try {
      let leads;
      try {
        leads = await Lead.findUnclaimed();
      } catch (error) {
        throw new DatabaseError('An error occurred while retrieving unclaimed leads. Please try again later or contact support if the problem persists.');
      }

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
    } catch (error) {
      // Re-throw custom errors as-is
      if (error.statusCode) {
        throw error;
      }
      // Wrap unexpected errors
      throw new DatabaseError('An error occurred while retrieving leads. Please try again later.');
    }
  },

  // Get all leads for logged in user
  async getMyLeads(req, res, next) {
    try {
      const userId = req.userId;
      let leads;
      try {
        leads = await Lead.findByUserId(userId);
      } catch (error) {
        throw new DatabaseError('An error occurred while retrieving your leads. Please try again later or contact support if the problem persists.');
      }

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
    } catch (error) {
      // Re-throw custom errors as-is
      if (error.statusCode) {
        throw error;
      }
      // Wrap unexpected errors
      throw new DatabaseError('An error occurred while retrieving your leads. Please try again later.');
    }
  },

  // Claim a lead
  async claim(req, res, next) {
    try {
      const { lead_id } = req.body;
      const userId = req.userId;

      // Check if lead exists
      let lead;
      try {
        lead = await Lead.findById(lead_id);
      } catch (error) {
        throw new DatabaseError('An error occurred while checking the lead. Please try again later or contact support if the problem persists.');
      }

      if (!lead) {
        throw new NotFoundError(
          `The lead with ID ${lead_id} could not be found. Please verify the lead ID and try again.`,
          [{
            field: 'lead_id',
            message: `No lead found with ID ${lead_id}`,
            value: lead_id,
          }]
        );
      }

      // Check if lead is already claimed
      if (lead.user_id !== null) {
        throw new ValidationError(
          `This lead has already been claimed by another user and is no longer available. Please select a different unclaimed lead.`,
          [{
            field: 'lead_id',
            message: `Lead with ID ${lead_id} is already claimed by user ${lead.user_id}`,
            value: lead_id,
          }]
        );
      }

      // Claim the lead
      let claimedLead;
      try {
        claimedLead = await Lead.claim(lead_id, userId);
      } catch (error) {
        // Handle case where lead was claimed between check and update
        if (error.code === '23503' || error.constraint) {
          throw new ValidationError(
            'This lead may have been claimed by another user just now. Please refresh the list and try claiming a different lead.',
            [{
              field: 'lead_id',
              message: 'Lead is no longer available for claiming',
              value: lead_id,
            }]
          );
        }
        throw new DatabaseError('Failed to claim the lead. Please try again later or contact support if the problem persists.');
      }

      if (!claimedLead) {
        throw new NotFoundError(
          `The lead with ID ${lead_id} could not be found or claimed. Please verify the lead ID and try again.`
        );
      }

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
    } catch (error) {
      // Re-throw custom errors as-is
      if (error.statusCode) {
        throw error;
      }
      // Wrap unexpected errors
      throw new DatabaseError('An error occurred while claiming the lead. Please try again later or contact support if the problem persists.');
    }
  },
};

module.exports = leadController;

