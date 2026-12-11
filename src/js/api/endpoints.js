export const API_URL = import.meta.env?.VITE_API_URL ?? "http://localhost:5174";

export const endpoints = {
  courses: "/topic5/courses",
  course: (id) => `/topic5/courses/${id}`,
  courseReviews: (id) => `/topic5/courses/${id}/reviews`,
  courseModules: (id) => `/topic5/courses/${id}/modules`,
  instructors: "/topic5/instructors",
  instructor: (id) => `/topic5/instructors/${id}`,
  categories: "/topic5/categories",
  reviews: "/topic5/reviews",
  promos: "/topic5/promos",
  enrollments: "/topic5/enrollments"
};
