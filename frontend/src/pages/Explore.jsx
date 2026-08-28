import {
  useEffect,
  useState,
} from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import UserCard from "../components/UserCard";

const API =
  "http://localhost:5000/api";

function Explore({
  token,
  currentUser,
  setPage,
  openProfile,
}) {
  const [
    query,
    setQuery,
  ] = useState("");

  const [
    users,
    setUsers,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");


  // ==========================================
  // LOAD ALL USERS
  // ==========================================

  const loadUsers =
    async () => {
      try {
        setLoading(true);

        setError("");

        const response =
          await fetch(
            `${API}/users`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to load users"
          );
        }

        setUsers(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (error) {
        console.error(
          "Error loading users:",
          error
        );

        setUsers([]);

        setError(
          error.message ||
          "Failed to load students"
        );

      } finally {
        setLoading(false);
      }
    };


  // ==========================================
  // SEARCH USERS
  // ==========================================

  const searchUsers =
    async (searchQuery) => {
      try {
        setLoading(true);

        setError("");

        const response =
          await fetch(
            `${API}/users/search/${encodeURIComponent(
              searchQuery
            )}`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Search failed"
          );
        }

        setUsers(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (error) {
        console.error(
          "Search error:",
          error
        );

        setUsers([]);

        setError(
          error.message ||
          "Search failed"
        );

      } finally {
        setLoading(false);
      }
    };


  // ==========================================
  // LOAD USERS WHEN EXPLORE OPENS
  // ==========================================

  useEffect(() => {
    if (!token) {
      return;
    }

    loadUsers();

  }, [token]);


  // ==========================================
  // LIVE SEARCH
  // ==========================================

  useEffect(() => {
    if (!token) {
      return;
    }

    const searchQuery =
      query.trim();

    // If empty,
    // load all students

    if (!searchQuery) {
      const timer =
        setTimeout(() => {
          loadUsers();
        }, 300);

      return () =>
        clearTimeout(timer);
    }


    // Wait 400ms after typing
    // before searching

    const timer =
      setTimeout(() => {
        searchUsers(searchQuery);
      }, 400);


    return () =>
      clearTimeout(timer);

  }, [
    query,
    token,
  ]);


  // ==========================================
  // SUBMIT SEARCH
  // ==========================================

  const handleSearch =
    (event) => {
      event.preventDefault();

      const searchQuery =
        query.trim();

      if (!searchQuery) {
        loadUsers();
        return;
      }

      searchUsers(
        searchQuery
      );
    };


  // ==========================================
  // CLEAR SEARCH
  // ==========================================

  const clearSearch =
    () => {
      setQuery("");

      loadUsers();
    };


  // ==========================================
  // REFRESH USERS
  // ==========================================

  const refreshUsers =
    () => {
      if (query.trim()) {
        searchUsers(
          query.trim()
        );
      } else {
        loadUsers();
      }
    };


  return (
    <>
      <Navbar
        currentUser={currentUser}
        setPage={setPage}
        openProfile={openProfile}
        token={token}
      />

      <main className="main-layout">

        {/* LEFT SIDEBAR */}

        <Sidebar
          currentUser={currentUser}
          setPage={setPage}
          openProfile={openProfile}
          logout={() => {
            localStorage.clear();
            window.location.reload();
          }}
        />


        {/* EXPLORE CONTENT */}

        <section
          className="
            page-content
            explore-page
          "
        >

          {/* HEADER */}

          <div className="explore-header">

            <div>

              <h2>
                Explore Students
              </h2>

              <p>
                Discover and connect
                with students on camPUs.
              </p>

            </div>


            <button
              type="button"
              className="
                refresh-users-button
              "
              onClick={refreshUsers}
              disabled={loading}
              title="Refresh students"
            >
              ↻
            </button>

          </div>


          {/* SEARCH */}

          <form
            className="
              search-form
              explore-search-form
            "
            onSubmit={handleSearch}
          >

            <div
              className="
                explore-search-input
              "
            >

              <input
                type="text"
                value={query}
                onChange={(event) =>
                  setQuery(
                    event.target.value
                  )
                }
                placeholder="
                  Search by name or username
                "
              />


              {query && (

                <button
                  type="button"
                  className="
                    clear-search-button
                  "
                  onClick={clearSearch}
                  title="Clear search"
                >
                  ×
                </button>

              )}

            </div>


            <button
              type="submit"
              className="
                explore-search-button
              "
            >
              Search
            </button>

          </form>


          {/* STUDENT COUNT */}

          {!loading &&
            !error && (

              <div
                className="
                  explore-results-info
                "
              >

                {query.trim()
                  ? (
                    <>
                      {users.length}
                      {" "}
                      student
                      {users.length !== 1
                        ? "s"
                        : ""}
                      {" "}
                      found
                    </>
                  )
                  : (
                    <>
                      {users.length}
                      {" "}
                      student
                      {users.length !== 1
                        ? "s"
                        : ""}
                      {" "}
                      available
                    </>
                  )}

              </div>

            )}


          {/* LOADING */}

          {loading && (

            <div
              className="
                explore-loading
              "
            >
              <div
                className="
                  explore-loader
                "
              />

              <p>
                Loading students...
              </p>
            </div>

          )}


          {/* ERROR */}

          {!loading &&
            error && (

              <div
                className="
                  explore-error
                "
              >

                <p>
                  {error}
                </p>

                <button
                  type="button"
                  onClick={
                    refreshUsers
                  }
                >
                  Try Again
                </button>

              </div>

            )}


          {/* EMPTY STATE */}

          {!loading &&
            !error &&
            users.length === 0 && (

              <div
                className="
                  explore-empty
                "
              >

                <div
                  className="
                    explore-empty-icon
                  "
                >
                  👥
                </div>

                <h3>
                  No students found
                </h3>

                <p>
                  {query.trim()
                    ? (
                      <>
                        We couldn't find
                        anyone matching
                        "{query}".
                      </>
                    )
                    : (
                      <>
                        There are no
                        students to show
                        right now.
                      </>
                    )}
                </p>


                {query.trim() && (

                  <button
                    type="button"
                    onClick={
                      clearSearch
                    }
                  >
                    Clear Search
                  </button>

                )}

              </div>

            )}


          {/* STUDENT LIST */}

          {!loading &&
            !error &&
            users.length > 0 && (

              <div
                className="
                  user-list
                  explore-user-list
                "
              >

                {users.map(
                  (user) => (

                    <UserCard
                      key={user._id}
                      user={user}
                      openProfile={
                        openProfile
                      }
                      token={token}
                      currentUser={
                        currentUser
                      }
                    />

                  )
                )}

              </div>

            )}

        </section>

      </main>
    </>
  );
}

export default Explore;