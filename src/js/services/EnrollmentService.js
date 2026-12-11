import { endpoints } from "../api/endpoints.js";
import { ItemService } from "./ItemService.js";

export class EnrollmentService extends ItemService {
  constructor(options) {
    super(endpoints.enrollments, options);
  }

  create(values) {
    return super.create({ ...values, createdAt: new Date().toISOString() });
  }
}
