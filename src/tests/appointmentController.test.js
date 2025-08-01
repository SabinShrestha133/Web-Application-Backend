const appointmentController = require("../controllers/appointmentController");
const appointment = require("../model/appointment");

// Mock Sequelize Methods
jest.mock("../model/appointment", () => ({
  create: jest.fn(),
  findAll: jest.fn(),
  findByPk: jest.fn(),
  update: jest.fn(),
  destroy: jest.fn(),
}));

describe("Appointment Controller", () => {
  const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  };

  it("should create a new appointment", async () => {
    const req = {
      body: {
        appointmentName: "Test",
        price: 99.99,
        description: "Test Desc",
      },
    };
    const res = mockResponse();
    appointment.create.mockResolvedValue(req.body);

    await appointmentController.createAppointment(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining(req.body));
  });

  it("should return all appointments", async () => {
    const req = {};
    const res = mockResponse();
    appointment.findAll.mockResolvedValue([{ id: 1, appointmentName: "Test Appointment" }]);

    await appointmentController.getAllAppointments(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.arrayContaining([{ id: 1, appointmentName: "Test Appointment" }])
    );
  });

  it("should return an appointment by ID", async () => {
    const req = { params: { id: 1 } };
    const res = mockResponse();
    appointment.findByPk.mockResolvedValue({ id: 1, appointmentName: "Test Appointment" });

    await appointmentController.getAppointmentById(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });

  it("should return 404 if appointment not found", async () => {
    const req = { params: { id: 2 } };
    const res = mockResponse();
    appointment.findByPk.mockResolvedValue(null);

    await appointmentController.getAppointmentById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Appointment not found" });
  });
});
