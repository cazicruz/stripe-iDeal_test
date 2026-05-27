const checkoutButton = document.getElementById('checkout-button');

checkoutButton.addEventListener('click', async () => {
  checkoutButton.textContent = 'Redirecting...';
  checkoutButton.disabled = true;

  try {
    const response = await fetch('/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await response.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      throw new Error(data.error || 'Unable to create checkout session');
    }
  } catch (error) {
    console.error(error);
    alert('Checkout failed. Please try again.');
    checkoutButton.textContent = 'Buy with Stripe';
    checkoutButton.disabled = false;
  }
});
