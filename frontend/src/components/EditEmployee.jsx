
import { useState } from 'react'
import './EditEmployee.css'

function EditEmployee({ employee, onClose, onEmployeeUpdated }) {
  const formatDate = (date) => {
    if (!date) return ''

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return ''

    const year = parsedDate.getFullYear()
    const month = String(parsedDate.getMonth() + 1).padStart(2, '0')
    const day = String(parsedDate.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const [formData, setFormData] = useState({
    employeeId: employee.employeeId || '',
    name: employee.name || '',
    email: employee.email || '',
    phone: employee.phone || '',
    profilePhoto: employee.profilePhoto || '',
    gender: employee.gender || '',
    dateOfBirth: formatDate(employee.dateOfBirth),
    department: employee.department || '',
    position: employee.position || '',
    employmentType: employee.employmentType || '',
    joiningDate: formatDate(employee.joiningDate),
    salary: employee.salary ?? '',
    address: employee.address || '',
    status: employee.status || 'Active',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.trim())) {
      return 'Please enter a valid email address.'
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

    const today = new Date()
    today.setHours(0, 0, 0, 0)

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

    if (salary === '' || !Number.isFinite(Number(salary))) {
      return 'Please enter a valid salary.'
    }

    if (Number(salary) <= 0) {
      return 'Salary must be greater than zero.'
    }

    return ''
  }

  // Update Employee
  const handleSubmit = async (e) => {
    e.preventDefault()

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    try {
      setLoading(true)
      setError('')

      const token =
        localStorage.getItem('employeeToken') ||
        sessionStorage.getItem('employeeToken')

      if (!token) {
        throw new Error('Please login again.')
      }

      const response = await fetch(
        `http://localhost:5000/api/employees/${employee._id}`,
        {
          method: 'PUT',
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
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update employee.')
      }

      if (onEmployeeUpdated) {
        await onEmployeeUpdated()
      }

      alert('Employee updated successfully!')
      onClose()
    } catch (error) {
      setError(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="employee-modal-overlay">
      <div className="employee-modal">

        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <h2>Edit Employee</h2>
            <p>Update employee information below.</p>
          </div>

          <button
            type="button"
            className="close-modal"
            onClick={onClose}
            disabled={loading}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>

          {/* Personal Information */}
          <h3 className="form-section-title">
            Personal Information
          </h3>

          <div className="employee-form-grid">

            <div className="form-group">
              <label>Employee ID</label>
              <input
                type="text"
                name="employeeId"
                value={formData.employeeId}
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="example@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="0771234567"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Profile Photo</label>
              <input
                type="file"
                name="profilePhoto"
                accept="image/*"
                onChange={handlePhotoChange}
              />

              <small>JPG, PNG or other image formats (Max 2MB)</small>

              {formData.profilePhoto && (
                <div className="employee-photo-container">
                  <img
                    src={formData.profilePhoto}
                    alt="Employee Preview"
                    className="employee-photo-preview"
                  />
                  <span>Photo Preview</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                name="address"
                placeholder="Enter address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          {/* Employment Information */}
          <h3 className="form-section-title">
            Employment Information
          </h3>

          <div className="employee-form-grid">

            <div className="form-group">
              <label>Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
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
              <label>Position</label>
              <input
                type="text"
                name="position"
                placeholder="Software Developer"
                value={formData.position}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Employment Type</label>
              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
                required
              >
                <option value="">Select Employment Type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>
            </div>

            <div className="form-group">
              <label>Joining Date</label>
              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleChange}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="form-group">
              <label>Monthly Salary</label>
              <input
                type="number"
                name="salary"
                placeholder="85000"
                min="0.01"
                step="0.01"
                value={formData.salary}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

          </div>

          {/* Error Message */}
          {error && (
            <p className="employee-form-error" role="alert">
              {error}
            </p>
          )}

          {/* Form Buttons */}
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
              {loading ? 'Updating...' : 'Update Employee'}
            </button>

          </div>

        </form>
      </div>
    </div>
  )
}

export default EditEmployee
