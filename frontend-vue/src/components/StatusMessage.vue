<script setup>
defineProps({
  variant: {
    type: String,
    default: 'info',
    validator: (value) => ['info', 'success', 'error'].includes(value),
  },
})
</script>

<template>
  <p
    :class="['form-message', variant === 'success' && 'form-message--success', variant === 'error' && 'form-message--error']"
    :role="variant === 'error' ? 'alert' : 'status'"
    :aria-live="variant === 'error' ? 'assertive' : 'polite'"
  >
    <slot />
  </p>
</template>
