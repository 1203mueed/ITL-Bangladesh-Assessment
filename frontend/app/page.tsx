"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./page.module.css";

type Employee = {
  id: number;
  name: string;
  department: string;
  salary: string;
  joining_date: string;
};

type PaginatedEmployees = {
  items: Employee[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 4;

function formatSalary(value: string) {
  const amount = Number(value);
  if (Number.isNaN(amount)) {
    return value;
  }
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Home() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cacheRef = useRef<Map<number, PaginatedEmployees>>(new Map());

  const endpoint = useMemo(
    () =>
      API_BASE_URL
        ? `${API_BASE_URL}/employees/paginated?limit=${PAGE_SIZE}`
        : "",
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadEmployees() {
      try {
        setLoading(true);
        setError(null);

        if (!endpoint) {
          throw new Error("Missing NEXT_PUBLIC_API_URL");
        }

        const cachedPage = cacheRef.current.get(currentPage);
        if (cachedPage) {
          setEmployees(cachedPage.items);
          setTotalPages(cachedPage.total_pages);
          setLoading(false);
          return;
        }

        const response = await fetch(`${endpoint}&page=${currentPage}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Could not fetch employee data.");
        }

        const data: PaginatedEmployees = await response.json();
        cacheRef.current.set(currentPage, data);
        setEmployees(data.items);
        setTotalPages(data.total_pages);
      } catch (requestError) {
        if (
          requestError instanceof DOMException &&
          requestError.name === "AbortError"
        ) {
          return;
        }
        setError("Could not load employees. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadEmployees();
    return () => controller.abort();
  }, [endpoint, currentPage]);

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>Employee Directory</h1>
        <p className={styles.subtitle}>
          This is a simple full-stack application where data stored in a PostgreSQL
          database is exposed through a FastAPI backend and visualized in a Next.js
          frontend.
        </p>
        <p className={styles.info}>
          Database: Supabase PostgreSQL | Backend: FastAPI | Frontend: Next.js
        </p>
        <div className={styles.badges}>
          <span className={styles.badge}>Supabase</span>
          <span className={styles.badge}>FastAPI</span>
          <span className={styles.badge}>Next.js</span>
        </div>

        {loading ? <p className={styles.state}>Loading employees...</p> : null}
        {error ? <p className={styles.error}>{error}</p> : null}

        {!loading && !error ? (
          <div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Salary (BDT)</th>
                    <th>Joining Date</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.name}</td>
                      <td>{employee.department}</td>
                      <td>{formatSalary(employee.salary)}</td>
                      <td>{formatDate(employee.joining_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.pagination}>
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
