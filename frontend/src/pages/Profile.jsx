import React, { useState } from 'react';
import { User, Mail, Phone, Lock, Camera } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Profile = () => {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: 'John Doe',
    email: 'john.doe@stockmaster.com',
    phone: '+1 (555) 123-4567',
    role: 'Administrator',
    warehouse: 'Main Warehouse',
  });
  
  const handleSave = () => {
    setEditing(false);
    // Save logic here
  };
  
  const recentActivity = [
    { action: 'Created Receipt REC-001', time: '2 hours ago' },
    { action: 'Updated Product "Laptop Dell XPS 15"', time: '5 hours ago' },
    { action: 'Approved Delivery DEL-045', time: '1 day ago' },
    { action: 'Added new warehouse "Branch C"', time: '2 days ago' },
  ];
  
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <div className="flex items-center space-x-6 mb-6">
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary-dark rounded-full flex items-center justify-center text-white text-3xl font-bold">
                    {formData.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-gray-200 hover:bg-gray-50 transition-colors">
                    <Camera className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{formData.name}</h2>
                  <p className="text-gray-600">{formData.role}</p>
                  <Button
                    variant={editing ? 'secondary' : 'outline'}
                    size="sm"
                    className="mt-2"
                    onClick={() => setEditing(!editing)}
                  >
                    {editing ? 'Cancel' : 'Edit Profile'}
                  </Button>
                </div>
              </div>
              
              <div className="space-y-4">
                <Input
                  label="Full Name"
                  icon={User}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!editing}
                />
                <Input
                  label="Email Address"
                  icon={Mail}
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!editing}
                />
                <Input
                  label="Phone Number"
                  icon={Phone}
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={!editing}
                />
                <Input
                  label="Role"
                  value={formData.role}
                  disabled
                />
                <Input
                  label="Assigned Warehouse"
                  value={formData.warehouse}
                  disabled
                />
                
                {editing && (
                  <Button variant="primary" className="w-full" onClick={handleSave}>
                    Save Changes
                  </Button>
                )}
              </div>
            </Card>
            
            {/* Change Password */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
              <div className="space-y-4">
                <Input label="Current Password" icon={Lock} type="password" />
                <Input label="New Password" icon={Lock} type="password" />
                <Input label="Confirm New Password" icon={Lock} type="password" />
                <Button variant="primary">Update Password</Button>
              </div>
            </Card>
          </div>
          
          {/* Recent Activity */}
          <div>
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.action}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
