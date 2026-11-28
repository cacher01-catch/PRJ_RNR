document.addEventListener("DOMContentLoaded", () => {
  let selectedRole = "student";
  const roleButtons = document.querySelectorAll(".role-option");
  const form = document.getElementById("register-form");
  const message = document.getElementById("form-message");

  roleButtons.forEach(button => {
    button.addEventListener("click", () => {
      selectedRole = button.dataset.role;
      roleButtons.forEach(item => item.classList.toggle("active", item === button));
    });
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    message.textContent = "";

    const name = document.getElementById("full-name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const avatar = document.getElementById("avatar").files[0];

    if (!window.supabase || !window.REINDEER_SUPABASE_URL ||
        !window.REINDEER_SUPABASE_ANON_KEY ||
        window.REINDEER_SUPABASE_URL.includes("YOUR_") ||
        window.REINDEER_SUPABASE_ANON_KEY.includes("YOUR_")) {
      message.textContent = "Supabase isn't connected yet. Add your project URL and anon/publishable key in js/config.js, then try again.";
      return;
    }

    if (avatar && !avatar.type.startsWith("image/")) {
      message.textContent = "Please choose an image file for your profile picture.";
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Creating account...";

    try {
      const client = window.supabase.createClient(
        window.REINDEER_SUPABASE_URL,
        window.REINDEER_SUPABASE_ANON_KEY
      );

      // The account and profile metadata are created through Supabase Auth.
      // Avatar upload needs a configured Storage bucket and is intentionally
      // not attempted until a bucket name/policy has been chosen.
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role: selectedRole
          }
        }
      });

      if (error) throw error;

      if (avatar) {
        message.textContent = "Account created. Profile image upload still needs a Supabase Storage bucket to be configured.";
      } else if (data.session) {
        message.textContent = "Account created successfully! You can now continue to the app.";
      } else {
        message.textContent = "Account created! Check your email for the confirmation link.";
      }
      form.reset();
      selectedRole = "student";
      roleButtons.forEach(button => button.classList.toggle("active", button.dataset.role === "student"));
    } catch (error) {
      message.textContent = error.message || "Something went wrong while creating your account.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Create account ↗";
    }
  });
});
