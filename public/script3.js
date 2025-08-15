document.addEventListener("DOMContentLoaded", function () {
    const button = document.getElementById("submit");
    button.addEventListener("click", function (e) {
        e.preventDefault();
        const email = document.getElementById("email").value.trim();

        if (email === "") {
            alert("Please enter your email");
            return;
        }

        fetch("/forgot-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        })
        .then(async response => {
            const message = await response.text(); // since backend sends plain text
            if (response.ok) {
                alert(message); // e.g., "Password reset link sent to your email."
                window.location.href = "login.html";
            } else {
                alert("Error: " + message);
            }
        })
        .catch(error => {
            console.error("Error:", error);
            alert("An error occurred. Please try again.");
        });
    });
});
