import { Appointment } from '../models/appointment/Appointment.js';

const create = async (req, res) => {
  try {
    const { userId, vehicleType, vehicleName, date, time, status = 'Pending' } = req.body;
    const appointment = await Appointment.create({ userId, vehicleType, vehicleName, date, time, status });
    res.status(201).send({ data: appointment });
  } catch (e) {
    res.status(500).send({ message: 'Failed to create appointment', error: e.message });
  }
};

const getByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const appointments = await Appointment.findAll({
      where: { userId },
      order: [['date', 'ASC']],
    });
    res.status(200).send({ data: appointments });
  } catch (e) {
    res.status(500).send({ message: 'Failed to fetch appointments', error: e.message });
  }
};

const getAll = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({ order: [['date', 'ASC']] });
    res.status(200).send({ data: appointments });
  } catch (e) {
    res.status(500).send({ message: 'Failed to fetch all appointments', error: e.message });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { vehicleType, vehicleName, date, time, status } = req.body;
    const [updated] = await Appointment.update(
      { vehicleType, vehicleName, date, time, status },
      { where: { id } }
    );
    if (updated) {
      const updatedAppointment = await Appointment.findByPk(id);
      res.status(200).send({ data: updatedAppointment });
    } else {
      res.status(404).send({ message: 'Appointment not found' });
    }
  } catch (e) {
    res.status(500).send({ message: 'Failed to update appointment', error: e.message });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Appointment.destroy({ where: { id } });
    if (deleted) {
      res.status(200).send({ message: 'Appointment deleted' });
    } else {
      res.status(404).send({ message: 'Appointment not found' });
    }
  } catch (e) {
    res.status(500).send({ message: 'Failed to delete appointment', error: e.message });
  }
};

export const appointmentController = {
  create,
  getByUser,
  getAll,
  update,
  remove,
}; 