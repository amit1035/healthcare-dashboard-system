import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import apiClient from '../services/apiClient';

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  
  // State for multi-step form
  const [location, setLocation] = useState('');
  const [hospital, setHospital] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [purpose, setPurpose] = useState('');

  // State for API data
  const [locations, setLocations] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [availableDoctors, setAvailableDoctors] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAppointments();
    fetchLocations();
    fetchSpecialties();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await apiClient.get('/appointments');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/locations');
      setLocations(response.data);
    } catch (error) {
      setError('Failed to fetch locations');
      console.error('Error fetching locations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async (locationId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/hospitals?location=${locationId}`);
      setHospitals(response.data);
    } catch (error) {
      setError('Failed to fetch hospitals');
      console.error('Error fetching hospitals:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecialties = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/specialties');
      setSpecialties(response.data);
    } catch (error) {
      setError('Failed to fetch specialties');
      console.error('Error fetching specialties:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async (hospitalId, specialtyId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/doctors?hospital=${hospitalId}&specialty=${specialtyId}`);
      setAvailableDoctors(response.data);
    } catch (error) {
      setError('Failed to fetch doctors');
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = async () => {
    try {
      setLoading(true);
      const appointmentData = {
        location,
        hospital,
        specialty,
        doctorId,
        date: selectedDate.toISOString().split('T')[0],
        time: selectedTime,
        purpose
      };
      
      await apiClient.post('/appointments', appointmentData);
      setShowModal(false);
      resetForm();
      fetchAppointments();
    } catch (error) {
      setError('Failed to book appointment');
      console.error('Error booking appointment:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCurrentStep(1);
    setLocation('');
    setHospital('');
    setSpecialty('');
    setDoctorId('');
    setSelectedTime('');
    setPurpose('');
    setHospitals([]);
    setAvailableDoctors([]);
    setError('');
  };

  const handleNextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Effect to fetch hospitals when location changes
  useEffect(() => {
    if (location) {
      fetchHospitals(location);
    } else {
      setHospitals([]);
    }
  }, [location]);

  // Effect to fetch doctors when hospital and specialty change
  useEffect(() => {
    if (hospital && specialty) {
      fetchDoctors(hospital, specialty);
    } else {
      setAvailableDoctors([]);
    }
  }, [hospital, specialty]);

  const getSelectedDoctorName = () => {
    const doctor = availableDoctors.find(d => d.id === parseInt(doctorId));
    return doctor ? doctor.name : '';
  };

  const getSelectedHospitalName = () => {
    const hospitalObj = hospitals.find(h => h.id === hospital);
    return hospitalObj ? hospitalObj.name : '';
  };

  const getSelectedLocationName = () => {
    const locationObj = locations.find(l => l.id === location);
    return locationObj ? locationObj.name : '';
  };

  const getSelectedSpecialtyName = () => {
    const specialtyObj = specialties.find(s => s.id === specialty);
    return specialtyObj ? specialtyObj.name : '';
  };

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dayAppointments = appointments.filter(appt => 
        new Date(appt.date).toDateString() === date.toDateString()
      );
      return dayAppointments.length > 0 ? (
        <div className="text-center">
          <span className="badge badge-primary">{dayAppointments.length}</span>
        </div>
      ) : null;
    }
  };

  const renderStepContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="alert alert-danger">
          {error}
          <button 
            onClick={() => {
              setError('');
              if (currentStep === 1) fetchLocations();
              if (currentStep === 2) fetchHospitals(location);
              if (currentStep === 4) fetchDoctors(hospital, specialty);
            }}
            className="btn btn-secondary ml-2"
          >
            Retry
          </button>
        </div>
      );
    }

    switch (currentStep) {
      case 1:
        return (
          <div>
            <h3 className="text-lg font-medium mb-4">Select Location</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {locations.map(loc => (
                <label key={loc.id} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="location"
                    value={loc.id}
                    checked={location === loc.id}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mr-3"
                  />
                  <span>{loc.name}</span>
                </label>
              ))}
            </div>
          </div>
        );
      
      case 2:
        return (
          <div>
            <h3 className="text-lg font-medium mb-4">Select Hospital</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {hospitals.map(hosp => (
                <label key={hosp.id} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="hospital"
                    value={hosp.id}
                    checked={hospital === hosp.id}
                    onChange={(e) => setHospital(e.target.value)}
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium">{hosp.name}</div>
                    <div className="text-sm text-gray-500">{hosp.address}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        );
      
      case 3:
        return (
          <div>
            <h3 className="text-lg font-medium mb-4">Select Specialty</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {specialties.map(spec => (
                <label key={spec.id} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="specialty"
                    value={spec.id}
                    checked={specialty === spec.id}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="mr-3"
                  />
                  <span>{spec.name}</span>
                </label>
              ))}
            </div>
          </div>
        );
      
      case 4:
        return (
          <div>
            <h3 className="text-lg font-medium mb-4">Select Doctor</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {availableDoctors.map(doc => (
                <label key={doc.id} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="doctor"
                    value={doc.id}
                    checked={doctorId === doc.id.toString()}
                    onChange={(e) => setDoctorId(e.target.value)}
                    className="mr-3"
                  />
                  <div className="flex-1">
                    <div className="font-medium">{doc.name}</div>
                    <div className="text-sm text-gray-500">{doc.specialty}</div>
                    <div className="text-xs text-gray-400">{doc.experience} years experience</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">${doc.consultationFee}</div>
                    <div className="text-xs text-gray-500">{doc.rating} ★</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        );
      
      case 5:
        return (
          <div>
            <h3 className="text-lg font-medium mb-4">Appointment Details</h3>
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Location</p>
                <p className="font-medium">{getSelectedLocationName()}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Hospital</p>
                <p className="font-medium">{getSelectedHospitalName()}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Specialty</p>
                <p className="font-medium">{getSelectedSpecialtyName()}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Doctor</p>
                <p className="font-medium">{getSelectedDoctorName()}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input 
                  type="date" 
                  value={selectedDate.toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(new Date(e.target.value))}
                  className="form-control"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <select 
                  value={selectedTime} 
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="form-select"
                >
                  <option value="">Select time</option>
                  <option value="09:00">09:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
                <textarea 
                  rows={3} 
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="form-control"
                  placeholder="Describe the reason for your appointment"
                ></textarea>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  const isStepComplete = () => {
    switch (currentStep) {
      case 1: return location !== '';
      case 2: return hospital !== '';
      case 3: return specialty !== '';
      case 4: return doctorId !== '';
      case 5: return selectedTime !== '' && purpose !== '';
      default: return false;
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Appointments</h1>
        <button 
          onClick={() => {
            setShowModal(true);
            resetForm();
          }}
          className="btn btn-primary flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Book Appointment
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">Calendar</h2>
            </div>
            <div className="card-body">
              <Calendar 
                onChange={setSelectedDate} 
                value={selectedDate}
                tileContent={tileContent}
                className="w-full"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">
                Appointments for {selectedDate.toDateString()}
              </h2>
            </div>
            <div className="card-body">
              {appointments.filter(appt => 
                new Date(appt.date).toDateString() === selectedDate.toDateString()
              ).length > 0 ? (
                <div className="space-y-4">
                  {appointments
                    .filter(appt => new Date(appt.date).toDateString() === selectedDate.toDateString())
                    .map(appt => (
                      <div key={appt.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between">
                          <h3 className="font-medium">{appt.doctorName}</h3>
                          <span className="text-sm text-gray-500">{appt.time}</span>
                        </div>
                        <p className="mt-1 text-gray-600">{appt.purpose}</p>
                        <div className="mt-2 flex justify-between items-center">
                          <span className={`badge ${appt.status === 'Confirmed' ? 'badge-success' : 'badge-warning'}`}>
                            {appt.status}
                          </span>
                          <div className="space-x-2">
                            <button className="btn btn-secondary text-sm">
                              Reschedule
                            </button>
                            <button className="btn btn-danger text-sm">
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-gray-500">No appointments scheduled for this date</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal - Responsive Design */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Book New Appointment</h3>
                <button 
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* Progress Steps - Responsive */}
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  {[1, 2, 3, 4, 5].map(step => (
                    <div key={step} className="flex items-center flex-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        step <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {step}
                      </div>
                      {step < 5 && (
                        <div className={`flex-1 h-1 mx-2 ${
                          step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                        }`}></div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-500">
                  <span className="hidden sm:inline">Location</span>
                  <span className="hidden sm:inline">Hospital</span>
                  <span className="hidden sm:inline">Specialty</span>
                  <span className="hidden sm:inline">Doctor</span>
                  <span className="hidden sm:inline">Details</span>
                </div>
              </div>
            </div>
            
            {/* Modal Body - Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {renderStepContent()}
            </div>
            
            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-between">
                <button
                  onClick={handlePrevStep}
                  disabled={currentStep === 1}
                  className={`btn ${currentStep === 1 ? 'btn-secondary opacity-50 cursor-not-allowed' : 'btn-secondary'}`}
                >
                  Previous
                </button>
                
                {currentStep < 5 ? (
                  <button
                    onClick={handleNextStep}
                    disabled={!isStepComplete() || loading}
                    className={`btn btn-primary ${(!isStepComplete() || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {loading ? 'Loading...' : 'Next'}
                  </button>
                ) : (
                  <button
                    onClick={handleBookAppointment}
                    disabled={!isStepComplete() || loading}
                    className={`btn btn-primary ${(!isStepComplete() || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {loading ? 'Booking...' : 'Book Appointment'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Appointments;