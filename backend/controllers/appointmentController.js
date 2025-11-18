const { Appointment, Doctor, Hospital, Location, Specialty } = require('../models');

// Get all appointments for a user
exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user._id })
      .populate({
        path: 'doctorId',
        populate: [
          { path: 'hospitalId', populate: 'locationId' },
          'specialtyId'
        ]
      })
      .sort({ date: 1, time: 1 });
    
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Book a new appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { location, hospital, specialty, doctorId, date, time, purpose } = req.body;
    
    const appointment = new Appointment({
      userId: req.user._id,
      doctorId,
      date,
      time,
      purpose,
      status: 'pending',
      location,
      hospital,
      specialty,
    });

    await appointment.save();

    // Emit real-time event
    req.app.get('io').emit('appointment-update', appointment);

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get available locations
exports.getLocations = async (req, res) => {
  try {
    const locations = await Location.find().sort({ name: 1 });
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get hospitals by location
exports.getHospitals = async (req, res) => {
  try {
    const { location } = req.query;
    const hospitals = await Hospital.find({ locationId: location }).sort({ name: 1 });
    res.json(hospitals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get specialties
exports.getSpecialties = async (req, res) => {
  try {
    const specialties = await Specialty.find().sort({ name: 1 });
    res.json(specialties);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get doctors by hospital and specialty
exports.getDoctors = async (req, res) => {
  try {
    const { hospital, specialty } = req.query;
    const doctors = await Doctor.find({ 
      hospitalId: hospital, 
      specialtyId: specialty 
    }).sort({ name: 1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};