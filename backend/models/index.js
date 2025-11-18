const mongoose = require('mongoose');
const User = require('./User');
const Appointment = require('./Appointment');
const MedicalRecord = require('./MedicalRecord');
const Message = require('./Message');
const Doctor = require('./Doctor');
const Hospital = require('./Hospital');
const Location = require('./Location');
const Specialty = require('./Specialty');

// Note: MongoDB doesn't have foreign key constraints like SQL databases.
// Relationships are maintained through references in the schema definitions.

module.exports = {
  mongoose,
  User,
  Appointment,
  MedicalRecord,
  Message,
  Doctor,
  Hospital,
  Location,
  Specialty,
};