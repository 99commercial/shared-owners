const mongoose = require('mongoose');
const { EMAIL_REGEX, tabBaseFields } = require('../shared');

/** Optional listing extras (announcement) */
const propertyExtrasSchema = new mongoose.Schema(
  {
    ...tabBaseFields('property', 'Property'),

    /** Kept for older records; no longer collected in the editor */
    responderEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Invalid responder email'],
    },
    announcement: { type: String, trim: true, maxlength: 150 },
    /** Announcement is hidden from the listing after this date */
    announcementEndDate: { type: Date },
  },
  { timestamps: true }
);

propertyExtrasSchema.pre('validate', function validateAnnouncement(next) {
  if (this.announcementEndDate && !this.announcement) {
    this.invalidate('announcementEndDate', 'announcementEndDate needs an announcement');
  }
  next();
});

module.exports = mongoose.model('PropertyExtras', propertyExtrasSchema);
