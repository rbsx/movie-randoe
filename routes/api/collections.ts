// fresh-project/routes/api/collections.ts

import { Handlers } from "$fresh/server.ts";
import { supabase } from "../../utils/supabase.ts";

export const handler: Handlers = {
  /**
   * GET /api/collections?name={collectionName}
   * Fetches a single collection by its unique name.
   */
  async GET(req) {
    const url = new URL(req.url);
    const name = url.searchParams.get("name");

    if (!name) {
      return new Response(
        JSON.stringify({ error: "Collection name is required." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    try {
      const { data, error } = await supabase
        .from("collections")
        .select("name, movies, watched")
        .eq("name", name)
        .single(); // .single() returns an error if no row or multiple rows are found

      if (error) {
        // PostgREST error for .single() when no rows are found
        if (error.code === "PGRST116") {
          return new Response(
            JSON.stringify({ error: "Collection not found." }),
            { status: 404, headers: { "Content-Type": "application/json" } },
          );
        }
        throw error; // Re-throw other database errors
      }

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error(err);
      return new Response(JSON.stringify({ error: "Internal server error." }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  },

  /**
   * POST /api/collections
   * Creates a new collection. Expects a JSON body with `name` and `movies`.
   */
  async POST(req) {
    try {
      const { name, movies, watched } = await req.json();

      if (!name || typeof name !== "string" || name.trim() === "") {
        return new Response(
          JSON.stringify({ error: "A valid collection name is required." }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        );
      }

      if (!Array.isArray(movies) || movies.length === 0) {
        return new Response(
          JSON.stringify({ error: "The movies list cannot be empty." }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        );
      }

      if (watched && !Array.isArray(watched)) {
        return new Response(
          JSON.stringify({ error: "The 'watched' field must be an array." }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        );
      }

      const { data, error } = await supabase
        .from("collections")
        .insert({ name: name.trim(), movies: movies, watched: watched || [] })
        .select()
        .single();

      if (error) {
        // unique constraint violation
        if (error.code === "23505") {
          return new Response(
            JSON.stringify({
              error: `A collection named '${name}' already exists.`,
            }),
            { status: 409, headers: { "Content-Type": "application/json" } },
          );
        }
        throw error;
      }

      return new Response(JSON.stringify(data), {
        status: 201, // 201 Created
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error(err);
      return new Response(JSON.stringify({ error: "Internal server error." }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  },

  /**
   * PATCH /api/collections
   * Updates an existing collection's 'watched' list.
   * Expects a JSON body with `name` and `watched`.
   */
  async PATCH(req) {
    try {
      const { name, watched } = await req.json();

      if (!name || typeof name !== "string" || name.trim() === "") {
        return new Response(
          JSON.stringify({ error: "A valid collection name is required." }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        );
      }

      if (!Array.isArray(watched)) {
        return new Response(
          JSON.stringify({ error: "The 'watched' field must be an array." }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        );
      }

      const { data, error } = await supabase
        .from("collections")
        .update({ watched: watched })
        .eq("name", name.trim())
        .select()
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          return new Response(
            JSON.stringify({ error: "Collection not found." }),
            { status: 404, headers: { "Content-Type": "application/json" } },
          );
        }
        throw error;
      }

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error(err);
      return new Response(JSON.stringify({ error: "Internal server error." }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  },
};
