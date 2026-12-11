
import { useState } from 'react'
import './AddEmployee.css'

function AddEmployee({ onClose, onEmployeeAdded }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    profilePhoto: '',
    gender: '',
    dateOfBirth: '',
    department: '',
    position: '',
    employmentType: '',
    joiningDate: '',
    salary: '',
    address: '',
    status: 'Active',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Get today's date in local YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    setError('')
  }

  // Profile Photo Validation
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      e.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be less than 2MB.')
      e.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        profilePhoto: reader.result,
      }))
      setError('')
    }

    reader.onerror = () => {
      setError('Unable to read the selected image.')
    }

    reader.readAsDataURL(file)
  }

  // Form Validation
  const validateForm = () => {
    const {
      name,
      email,
      phone,
      gender,
      dateOfBirth,
      department,
      position,
      employmentType,
      joiningDate,
      salary,
      address,
    } = formData

    if (!name.trim()) {
      return 'Please enter employee name.'
    }

    if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u.test(name.trim())) {
      return 'Name should contain only letters.'
    }

    if (!email.trim()) {
      return 'Please enter email address.'
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.trim())) {
      return 'Please enter a valid email address.'
    }

    if (!phone.trim()) {
      return 'Please enter phone number.'
    }

    const phoneDigits = phone.replace(/\D/g, '')

    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      return 'Please enter a valid phone number.'
    }

    if (!gender) {
      return 'Please select gender.'
    }

    if (!dateOfBirth) {
      return 'Please select date of birth.'
    }

    const todayString = getTodayDate()
    const today = new Date(`${todayString}T00:00:00`)
    const birthDate = new Date(`${dateOfBirth}T00:00:00`)

    if (birthDate >= today) {
      return 'Date of birth must be in the past.'
    }

    if (!address.trim()) {
      return 'Please enter employee address.'
    }

    if (!department) {
      return 'Please select department.'
    }

    if (!position.trim()) {
      return 'Please enter employee position.'
    }

    if (!employmentType) {
      return 'Please select employment type.'
    }

    if (!joiningDate) {
      return 'Please select joining date.'
    }

    const joining = new Date(`${joiningDate}T00:00:00`)

    if (joining < birthDate) {
      return 'Joining date cannot be before date of birth.'
    }

    if (joining > today) {
      return 'Joining date cannot be in the future.'
    }

    if (!salary || !Number.isFinite(Number(salary))) {
      return 'Please enter a valid salary.'
    }

    if (Number(salary) <= 0) {
      return 'Salary must be greater than zero.'
    }

    return ''
  }

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault()

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    const token =
      localStorage.getItem('employeeToken') ||
      sessionStorage.getItem('employeeToken')

    if (!token) {
      setError('Session expired. Please login again.')
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch('http://localhost:5000/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          position: formData.position.trim(),
          address: formData.address.trim(),
          salary: Number(formData.salary),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add employee.')
      }

      onEmployeeAdded()
      onClose()
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="employee-modal">
        <div className="modal-header">
          <div>
            <h2>Add New Employee</h2>
            <p>Enter employee information below</p>
          </div>

          <button
            type="button"
            className="close-modal"
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="employee-form-grid">

            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Gender *</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date of Birth *</label>
              <input
                type="date"
                name="dateOfBirth"
                max={getTodayDate()}
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Department *</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
              >
                <option value="">Select Department</option>
                <option value="IT">IT</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Operations">Operations</option>
                <option value="Customer Support">Customer Support</option>
                <option value="Administration">Administration</option>
              </select>
            </div>

            <div className="form-group">
              <label>Position *</label>
              <input
                type="text"
                name="position"
                placeholder="Enter job position"
                value={formData.position}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Employment Type *</label>
              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
              >
                <option value="">Select Employment Type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>
            </div>

            <div className="form-group">
              <label>Joining Date *</label>
              <input
                type="date"
                name="joiningDate"
                max={getTodayDate()}
                value={formData.joiningDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Salary *</label>
              <input
                type="number"
                name="salary"
                min="0.01"
                step="0.01"
                placeholder="Enter salary"
                value={formData.salary}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Employee Status *</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

            <div className="form-group">
              <label>Profile Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
              />
              {formData.profilePhoto && (
                <img
                  src={formData.profilePhoto}
                  alt="Employee preview"
                  className="employee-photo-preview"
                />
              )}
            </div>

            <div className="form-group full-width">
              <label>Address *</label>
              <textarea
                name="address"
                rows="3"
                placeholder="Enter employee address"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

          </div>

          {error && (
            <p className="employee-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="employee-form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-employee-button"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddEmployee
