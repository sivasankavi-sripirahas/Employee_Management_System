
import { useEffect, useState } from 'react'
import './Dashboard.css'
import AddEmployee from './AddEmployee'
import EditEmployee from './EditEmployee'

function Dashboard() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('All')
  const [activeSection, setActiveSection] = useState('dashboard')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const employeesPerPage = 5

  // Get Admin User Data
  const userData =
    localStorage.getItem('employeeUser') ||
    sessionStorage.getItem('employeeUser')

  let user = null

  try {
    user = userData ? JSON.parse(userData) : null
  } catch {
    user = null
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('employeeToken')
    localStorage.removeItem('employeeUser')

    sessionStorage.removeItem('employeeToken')
    sessionStorage.removeItem('employeeUser')

    window.location.reload()
  }

  // Fetch Employees
  const fetchEmployees = async () => {
    try {
      setLoading(true)
      setError('')

      const token =
        localStorage.getItem('employeeToken') ||
        sessionStorage.getItem('employeeToken')

      if (!token) {
        handleLogout()
        return
      }

      const response = await fetch(
        'http://localhost:5000/api/employees',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (response.status === 401 || response.status === 403) {
        handleLogout()
        return
      }

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to fetch employees.'
        )
      }

      setEmployees(data.employees || [])
    } catch (error) {
      setError(error.message || 'Unable to load employees.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  // Employee Statistics
  const totalEmployees = employees.length

  const activeEmployees = employees.filter(
    (employee) => employee.status === 'Active'
  ).length

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === 'Inactive'
  ).length

  const onLeaveEmployees = employees.filter(
    (employee) => employee.status === 'On Leave'
  ).length

  // Department Options
  const departmentOptions = [
    ...new Set(
      employees
        .map((employee) => employee.department?.trim())
        .filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b))

  // Format Employee ID
  const formatEmployeeId = (employeeId) => {
    const number = employeeId?.match(/\d+/)?.[0] || '0'
    return `EMP${number.padStart(3, '0')}`
  }

  // Search, Filter and Sort Employees
  const filteredEmployees = employees
    .filter((employee) => {
      const search = searchTerm.trim().toLowerCase()

      const matchesSearch =
        employee.employeeId?.toLowerCase().includes(search) ||
        employee.name?.toLowerCase().includes(search) ||
        employee.email?.toLowerCase().includes(search)

      const matchesDepartment =
        selectedDepartment === 'All' ||
        employee.department?.trim() === selectedDepartment

      return matchesSearch && matchesDepartment
    })
    .sort((a, b) => {
      const numberA = Number(
        a.employeeId?.match(/\d+/)?.[0] || 0
      )

      const numberB = Number(
        b.employeeId?.match(/\d+/)?.[0] || 0
      )

      return numberA - numberB
    })

  // Pagination Calculations
  const totalPages = Math.ceil(
    filteredEmployees.length / employeesPerPage
  )

  const startIndex = (currentPage - 1) * employeesPerPage

  const paginatedEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + employeesPerPage
  )

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  )

  const showingFrom =
    filteredEmployees.length === 0 ? 0 : startIndex + 1

  const showingTo = Math.min(
    startIndex + employeesPerPage,
    filteredEmployees.length
  )

  // Reset Pagination when Search or Filter Changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedDepartment])

  // Adjust Page after Employee Deletion
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [totalPages, currentPage])

  // Navigation
  const handleNavigation = (section) => {
    setActiveSection(section)

    const targetId =
      section === 'employees' ? 'employees' : 'dashboard'

    document.getElementById(targetId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  // Delete Employee
  const handleDelete = async (employeeId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this employee?'
    )

    if (!confirmDelete) return

    try {
      const token =
        localStorage.getItem('employeeToken') ||
        sessionStorage.getItem('employeeToken')

      if (!token) {
        handleLogout()
        return
      }

      const response = await fetch(
        `http://localhost:5000/api/employees/${employeeId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (response.status === 401 || response.status === 403) {
        handleLogout()
        return
      }

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to delete employee.'
        )
      }

      alert('Employee deleted successfully!')

      await fetchEmployees()
    } catch (error) {
      alert(error.message || 'Unable to delete employee.')
    }
  }

  // Edit Employee
  const handleEdit = (employee) => {
    setSelectedEmployee(employee)
  }

  // Close Edit Modal
  const handleCloseEdit = () => {
    setSelectedEmployee(null)
  }

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <h2>
          Employee<span>Hub</span>
        </h2>

        <nav>

          <a
            href="#dashboard"
            className={activeSection === 'dashboard' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              handleNavigation('dashboard')
            }}
          >
            <i className="fa-solid fa-house"></i>
            <span>Dashboard</span>
          </a>

          <a
            href="#employees"
            className={activeSection === 'employees' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              handleNavigation('employees')
            }}
          >
            <i className="fa-solid fa-users"></i>
            <span>Employees</span>
          </a>

          <a
            href="#departments"
            className={activeSection === 'departments' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              handleNavigation('departments')
            }}
          >
            <i className="fa-solid fa-building"></i>
            <span>Departments</span>
          </a>

          <a
            href="#settings"
            className={activeSection === 'settings' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              handleNavigation('settings')
            }}
          >
            <i className="fa-solid fa-gear"></i>
            <span>Settings</span>
          </a>

        </nav>

        {/* Logout Section */}
        <div className="sidebar-logout-section">

          <div className="logout-divider"></div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <i className="fa-solid fa-right-from-bracket"></i>
            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Page Header */}
        <header className="dashboard-header" id="dashboard">

          <div className="page-heading">

            {activeSection === 'employees' ? (
              <>
                <h1>
                  <i className="fa-solid fa-users"></i>
                  {' '}Employees
                </h1>

                <p>
                  Manage and monitor all employees in your organization.
                </p>
              </>
            ) : (
              <>
                <h1>Dashboard</h1>

                <p>
                  Welcome back, {user?.name || 'Admin'}!
                </p>
              </>
            )}

          </div>

          <div className="admin-profile">

            <div className="admin-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>

            <span>{user?.name || 'Admin'}</span>

          </div>

        </header>

        {/* Statistics */}
        <section className="statistics-section">

          <div className="statistics-container">

            {/* Total Employees */}
            <div className="statistics-card">

              <div className="statistics-icon total-icon">
                <i className="fa-solid fa-users"></i>
              </div>

              <div>
                <h3>Total Employees</h3>
                <p>{loading ? '...' : totalEmployees}</p>
              </div>

            </div>

            {/* Active Employees */}
            <div className="statistics-card">

              <div className="statistics-icon active-icon">
                <i className="fa-solid fa-user-check"></i>
              </div>

              <div>
                <h3>Active Employees</h3>
                <p>{loading ? '...' : activeEmployees}</p>
              </div>

            </div>

            {/* Inactive Employees */}
            <div className="statistics-card">

              <div className="statistics-icon inactive-icon">
                <i className="fa-solid fa-user-slash"></i>
              </div>

              <div>
                <h3>Inactive Employees</h3>
                <p>{loading ? '...' : inactiveEmployees}</p>
              </div>

            </div>

            {/* On Leave Employees */}
            <div className="statistics-card">

              <div className="statistics-icon on-leave-icon">
                <i className="fa-solid fa-calendar-check"></i>
              </div>

              <div>
                <h3>On Leave</h3>
                <p>{loading ? '...' : onLeaveEmployees}</p>
              </div>

            </div>

          </div>

        </section>

        {/* Employees Section */}
        <section className="employee-section" id="employees">

          {/* Section Heading */}
          <div className="section-heading">

            <div>
              <h2>Employees List</h2>
              <p>Manage your organization employees</p>
            </div>

            <button
              type="button"
              className="add-employee-button"
              onClick={() => setShowAddForm(true)}
            >
              <i className="fa-solid fa-plus"></i>
              {' '}Add Employee
            </button>

          </div>

          {loading ? (

            <div className="empty-state">
              <h3>Loading employees...</h3>
            </div>

          ) : error ? (

            <div className="empty-state">
              <h3>{error}</h3>

              <button
                type="button"
                className="add-employee-button"
                onClick={fetchEmployees}
              >
                Try Again
              </button>
            </div>

          ) : employees.length === 0 ? (

            <div className="empty-state">
              <h3>No employees found</h3>
              <p>Employee records will appear here.</p>

              <button
                type="button"
                className="add-employee-button"
                onClick={() => setShowAddForm(true)}
              >
                <i className="fa-solid fa-plus"></i>
                {' '}Add Employee
              </button>
            </div>

          ) : (

            <>

              {/* Search and Department Filter */}
              <div className="employee-toolbar">

                <div className="employee-search">

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="search-icon"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>

                  <input
                    type="text"
                    placeholder="Search by ID, name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                </div>

                {/* Department Filter */}
                <div className="employee-filter">

                  <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                  >
                    <option value="All">All Departments</option>

                    {departmentOptions.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}

                  </select>

                </div>

              </div>

              {/* Employee Table */}
              <div className="employee-table-wrapper">

                <table className="employee-table">

                  <thead>
                    <tr>
                      <th>Employee ID</th>
                      <th>Employee Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Department</th>
                      <th>Position</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {paginatedEmployees.length > 0 ? (

                      paginatedEmployees.map((employee) => (

                        <tr key={employee._id}>

                          <td>
                            {formatEmployeeId(employee.employeeId)}
                          </td>

                          {/* Employee Profile and Name */}
                          <td>
                            <div className="employee-name-cell">

                              {employee.profilePhoto ? (
                                <img
                                  src={employee.profilePhoto}
                                  alt={employee.name}
                                  className="employee-list-photo"
                                />
                              ) : (
                                <div className="employee-list-avatar">
                                  {employee.name?.charAt(0).toUpperCase()}
                                </div>
                              )}

                              <span>{employee.name}</span>

                            </div>
                          </td>

                          <td>{employee.email}</td>

                          <td>{employee.phone}</td>

                          <td>{employee.department}</td>

                          <td>{employee.position}</td>

                          {/* Employee Status */}
                          <td>
                            <span
                              className={`employee-status ${
                                employee.status === 'Active'
                                  ? 'status-active'
                                  : employee.status === 'Inactive'
                                  ? 'status-inactive'
                                  : employee.status === 'On Leave'
                                  ? 'status-on-leave'
                                  : ''
                              }`}
                            >
                              {employee.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td>

                            <div className="employee-actions">

                              <button
                                type="button"
                                className="table-edit-btn"
                                title="Edit Employee"
                                onClick={() => handleEdit(employee)}
                              >
                                <i className="fa-solid fa-pen"></i>
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                className="table-delete-btn"
                                title="Delete Employee"
                                onClick={() => handleDelete(employee._id)}
                              >
                                <i className="fa-solid fa-user-xmark"></i>
                                <span>Delete</span>
                              </button>

                            </div>

                          </td>

                        </tr>

                      ))

                    ) : (

                      <tr>
                        <td colSpan="8" className="no-results">
                          No matching employees found.
                        </td>
                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

              {/* Employee Pagination */}
              <div className="employee-pagination">

                <p>
                  Showing {showingFrom} to {showingTo} of{' '}
                  {filteredEmployees.length} employees
                </p>

                <div className="pagination-buttons">

                  {pageNumbers.map((page) => (

                    <button
                      key={page}
                      type="button"
                      className={
                        currentPage === page ? 'active-page' : ''
                      }
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>

                  ))}

                  <button
                    type="button"
                    className="next-page-button"
                    disabled={
                      currentPage >= totalPages || totalPages === 0
                    }
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                  >
                    Next
                    <i className="fa-solid fa-chevron-right"></i>
                  </button>

                </div>

              </div>

            </>

          )}

        </section>

      </main>

      {/* Add Employee Modal */}
      {showAddForm && (
        <AddEmployee
          onClose={() => setShowAddForm(false)}
          onEmployeeAdded={fetchEmployees}
        />
      )}

      {/* Edit Employee Modal */}
      {selectedEmployee && (
        <EditEmployee
          employee={selectedEmployee}
          onClose={handleCloseEdit}
          onEmployeeUpdated={fetchEmployees}
        />
      )}

    </div>
  )
}

export default Dashboard
