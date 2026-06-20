import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [file, setFile] = useState(null);

  const [prevPw, setPrevPw] = useState('');
  const [newPw, setNewPw] = useState('');

  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      const fd = new FormData();

      fd.append('name', name);

      if (file) {
        fd.append('profileImage', file);
      }

      const { data } = await api.put('/profile', fd, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      updateUser(data.user);

      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();

    if (newPw.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    setPwSaving(true);

    try {
      await api.put('/profile/password', {
        currentPassword: prevPw,
        newPassword: newPw,
      });

      toast.success('Password changed!');

      setPrevPw('');
      setNewPw('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error changing password');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-gray-500 text-sm">
          Manage your account settings
        </p>
      </div>

      {/* Profile Card */}
      <div className="card flex items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0 overflow-hidden">
          {user?.profileImage ? (
            <img
              src={`http://localhost:5000${user.profileImage}`}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            user?.name?.[0]?.toUpperCase()
          )}
        </div>

        <div>
          <h2 className="font-semibold text-lg">
            {user?.name}
          </h2>

          <p className="text-gray-500">
            {user?.email}
          </p>

          {user?.createdAt && (
            <p className="text-xs text-gray-400 mt-1">
              Member since{' '}
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      {/* Update Profile */}
      <form
        onSubmit={saveProfile}
        className="card space-y-4"
      >
        <h2 className="font-semibold">
          Update Profile
        </h2>

        <div>
          <label className="block text-sm font-medium mb-1">
            Name
          </label>

          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Profile Photo
          </label>

          <input
            type="file"
            accept="image/*"
            className="input py-2 text-sm"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-primary"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Change Password */}
      <form
        onSubmit={changePassword}
        className="card space-y-4"
      >
        <h2 className="font-semibold">
          Change Password
        </h2>

        <div>
          <label className="block text-sm font-medium mb-1">
            Current Password
          </label>

          <input
            type="password"
            className="input"
            value={prevPw}
            onChange={(e) => setPrevPw(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            New Password
          </label>

          <input
            type="password"
            className="input"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            required
            placeholder="Minimum 6 characters"
          />
        </div>

        <button
          type="submit"
          disabled={pwSaving}
          className="btn-primary"
        >
          {pwSaving ? 'Updating...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}