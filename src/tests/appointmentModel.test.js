const SequelizeMock = require("sequelize-mock");
const dbMock = new SequelizeMock();

const AppointmentMock = dbMock.define('Appointment', {
  id: 1,
  appointmentName: 'Test Appointment',
  price: 99.99,
  description: 'This is a test appointment',
  appointmentImage: 'test.jpg'
});

describe('Appointment Model', () => {
  it('should create an appointment', async () => {
    const appointment = await AppointmentMock.create({
      appointmentName: 'New Appointment',
      price: 49.99,
      description: 'A new test appointment',
      appointmentImage: 'new.jpg',
    });

    expect(appointment.appointmentName).toBe('New Appointment');
    expect(appointment.price).toBe(49.99);
    expect(appointment.description).toBe('A new test appointment');
    expect(appointment.appointmentImage).toBe('new.jpg');
  });

  it('should require an appointment name and price', async () => {
    await expect(AppointmentMock.create({})).rejects.toThrow();
  });
});
