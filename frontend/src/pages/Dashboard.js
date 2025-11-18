import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useRealTimeData } from '../services/socketService';
import apiClient from '../services/apiClient';

function Dashboard() {
  const [healthMetrics, setHealthMetrics] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const { subscribeToHealthMetrics, subscribeToAppointments } = useRealTimeData();

  useEffect(() => {
    // Fetch initial data
    const fetchData = async () => {
      try {
        // Mock data for development
        const mockMetrics = [
          { timestamp: '09:00', heartRate: 72, bloodPressure: 120, oxygenLevel: 98 },
          { timestamp: '10:00', heartRate: 75, bloodPressure: 122, oxygenLevel: 97 },
          { timestamp: '11:00', heartRate: 78, bloodPressure: 118, oxygenLevel: 98 },
          { timestamp: '12:00', heartRate: 80, bloodPressure: 125, oxygenLevel: 96 },
        ];
        
        const mockAppointments = [
          { id: 1, doctorName: 'Dr. Smith', date: new Date().toISOString(), time: '10:00', purpose: 'Regular Checkup', status: 'Confirmed' },
          { id: 2, doctorName: 'Dr. Johnson', date: new Date().toISOString(), time: '14:00', purpose: 'Follow-up', status: 'Confirmed' },
        ];
        
        const mockAlerts = [
          { id: 1, title: 'Medication Reminder', message: 'Take your blood pressure medication', severity: 'medium' },
        ];
        
        setHealthMetrics(mockMetrics);
        setAppointments(mockAppointments);
        setAlerts(mockAlerts);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchData();

    // Set up real-time subscriptions
    const unsubscribeMetrics = subscribeToHealthMetrics((newMetrics) => {
      setHealthMetrics(prev => [...prev, newMetrics]);
    });

    const unsubscribeAppointments = subscribeToAppointments((updatedAppointment) => {
      setAppointments(prev => 
        prev.map(appt => appt.id === updatedAppointment.id ? updatedAppointment : appt)
      );
    });

    // Cleanup function
    return () => {
      if (typeof unsubscribeMetrics === 'function') {
        unsubscribeMetrics();
      }
      if (typeof unsubscribeAppointments === 'function') {
        unsubscribeAppointments();
      }
    };
  }, [subscribeToHealthMetrics, subscribeToAppointments]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Health Dashboard</h1>
      
      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="mb-6">
          {alerts.map(alert => (
            <div key={alert.id} className={`alert ${alert.severity === 'high' ? 'alert-danger' : 'alert-warning'} flex justify-between items-center`}>
              <div>
                <strong>{alert.title}</strong> - {alert.message}
              </div>
              <button className="btn btn-secondary text-sm">Dismiss</button>
            </div>
          ))}
        </div>
      )}

      {/* Health Metrics Chart */}
      <div className="mb-6">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold">Health Metrics</h2>
          </div>
          <div className="card-body">
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={healthMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="timestamp" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="heartRate" stroke="#8884d8" activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="bloodPressure" stroke="#82ca9d" />
                  <Line type="monotone" dataKey="oxygenLevel" stroke="#ffc658" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Appointments and Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div>
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">Upcoming Appointments</h2>
            </div>
            <div className="card-body">
              {appointments.length > 0 ? (
                <div className="space-y-4">
                  {appointments.map(appt => (
                    <div key={appt.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between">
                        <h3 className="font-medium">{appt.doctorName}</h3>
                        <span className="text-sm text-gray-500">{new Date(appt.date).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-1 text-gray-600">{appt.purpose}</p>
                      <div className="mt-2 text-sm text-gray-500">{appt.time}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No upcoming appointments</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div>
          <div className="grid grid-cols-2 gap-4">
            <div className="card bg-blue-600 text-white">
              <div className="card-body text-center">
                <h3 className="font-medium">Heart Rate</h3>
                <div className="text-3xl font-bold my-2">
                  {healthMetrics.length > 0 ? healthMetrics[healthMetrics.length - 1].heartRate : '--'}
                </div>
                <div className="text-sm">BPM</div>
              </div>
            </div>
            <div className="card bg-green-600 text-white">
              <div className="card-body text-center">
                <h3 className="font-medium">Oxygen Level</h3>
                <div className="text-3xl font-bold my-2">
                  {healthMetrics.length > 0 ? healthMetrics[healthMetrics.length - 1].oxygenLevel : '--'}
                </div>
                <div className="text-sm">%</div>
              </div>
            </div>
            <div className="card bg-yellow-500 text-white">
              <div className="card-body text-center">
                <h3 className="font-medium">Blood Pressure</h3>
                <div className="text-3xl font-bold my-2">
                  {healthMetrics.length > 0 ? healthMetrics[healthMetrics.length - 1].bloodPressure : '--'}
                </div>
                <div className="text-sm">mmHg</div>
              </div>
            </div>
            <div className="card bg-cyan-500 text-white">
              <div className="card-body text-center">
                <h3 className="font-medium">Steps Today</h3>
                <div className="text-3xl font-bold my-2">8,542</div>
                <div className="text-sm">Steps</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;