// Import Supabase client
import { supabase } from './supabaseClient.js';

// Mobile menu toggle
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const nav = document.querySelector('.nav');

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
        mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
        nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
    });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
            
            // Close mobile menu if open
            if (nav && window.innerWidth <= 768) {
                nav.style.display = 'none';
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            }
        }
    });
});

// Intersection Observer for reveal animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('reveal');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all elements with reveal class
document.querySelectorAll('.reveal').forEach(el => {
    observer.observe(el);
});

// Form validation and submission
const form = document.getElementById('inscriptionForm');
const formSuccess = document.getElementById('formSuccess');

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone validation regex (French format)
const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;

function validateEmail(email) {
    return emailRegex.test(email);
}

function validatePhone(phone) {
    // Remove spaces, dots, dashes for validation
    const cleaned = phone.replace(/[\s.-]/g, '');
    return /^(?:(?:\+|00)33|0)[1-9]\d{8}$/.test(cleaned) || phoneRegex.test(phone);
}

function showError(fieldId, message) {
    const errorElement = document.getElementById(`error-${fieldId}`);
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    
    if (inputElement) {
        inputElement.style.borderColor = '#e74c3c';
    }
}

function clearError(fieldId) {
    const errorElement = document.getElementById(`error-${fieldId}`);
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
    
    if (inputElement) {
        inputElement.style.borderColor = '';
    }
}

function validateField(fieldId, value, validator, errorMessage) {
    if (!value || value.trim() === '') {
        showError(fieldId, 'Ce champ est obligatoire');
        return false;
    }
    
    if (validator && !validator(value)) {
        showError(fieldId, errorMessage);
        return false;
    }
    
    clearError(fieldId);
    return true;
}

// Real-time validation
const prenomInput = document.getElementById('prenom');
const nomInput = document.getElementById('nom');
const emailInput = document.getElementById('email');
const telephoneInput = document.getElementById('telephone');

if (prenomInput) {
    prenomInput.addEventListener('blur', () => {
        validateField('prenom', prenomInput.value, null, '');
    });
}

if (nomInput) {
    nomInput.addEventListener('blur', () => {
        validateField('nom', nomInput.value, null, '');
    });
}

if (emailInput) {
    emailInput.addEventListener('blur', () => {
        validateField('email', emailInput.value, validateEmail, 'Veuillez entrer une adresse email valide');
    });
}

if (telephoneInput) {
    telephoneInput.addEventListener('blur', () => {
        validateField('telephone', telephoneInput.value, validatePhone, 'Veuillez entrer un numéro de téléphone valide (format français)');
    });
}

// Form submission
if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get submit button
        const submitButton = form.querySelector('.btn-submit');
        const originalButtonText = submitButton.textContent;
        
        // Clear previous errors and messages
        ['prenom', 'nom', 'email', 'telephone', 'role'].forEach(field => {
            clearError(field);
        });
        formSuccess.classList.remove('show');
        formSuccess.innerHTML = '';
        
        // Validate all required fields
        const prenom = prenomInput.value.trim();
        const nom = nomInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const telephone = telephoneInput.value.trim();
        const role = document.getElementById('role').value || null;
        
        let isValid = true;
        
        if (!validateField('prenom', prenom, null, '')) {
            isValid = false;
        }
        
        if (!validateField('nom', nom, null, '')) {
            isValid = false;
        }
        
        if (!validateField('email', email, validateEmail, 'Veuillez entrer une adresse email valide')) {
            isValid = false;
        }
        
        if (!validateField('telephone', telephone, validatePhone, 'Veuillez entrer un numéro de téléphone valide (format français)')) {
            isValid = false;
        }
        
        if (!role) {
            showError('role', 'Veuillez sélectionner votre rôle');
            isValid = false;
        }
        
        if (!isValid) {
            // Scroll to first error
            const firstError = form.querySelector('.form-error[style*="block"]');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        
        // Disable button and show loading state
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="btn-loader"></span> Envoi en cours...';
        submitButton.classList.add('btn-loading');
        
        try {
            // Prepare data for Supabase
            const repetitiveTasks = document.getElementById('taches').value.trim() || null;
            
            const { data, error } = await supabase
                .from('user_test_signups')
                .insert([
                    {
                        first_name: prenom,
                        last_name: nom,
                        email: email,
                        phone: telephone,
                        role: role,
                        repetitive_tasks: repetitiveTasks,
                        consent_rgpd: true,
                        source: 'landing_form',
                        page_url: window.location.href,
                        user_agent: navigator.userAgent
                    }
                ])
                .select();
            
            if (error) {
                throw error;
            }
            
            // Success: Show success message
            formSuccess.innerHTML = `
                <strong>✅ Inscription enregistrée, merci !</strong><br>
                Merci ${prenom} ! Votre inscription a été enregistrée avec succès. Nous vous contacterons très prochainement pour les tests utilisateurs.
            `;
            formSuccess.classList.add('show', 'form-success-message');
            
            // Scroll to success message
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Reset form
            form.reset();
            
        } catch (error) {
            console.error('Erreur lors de l\'inscription:', error);
            
            // Handle specific Supabase errors
            let errorMessage = 'Une erreur est survenue lors de l\'envoi. Veuillez réessayer.';
            
            if (error.code === '23505') {
                // Unique constraint violation (email already exists)
                errorMessage = 'Cette adresse email est déjà enregistrée.';
                showError('email', 'Cette adresse email est déjà utilisée');
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            // Show error message
            formSuccess.innerHTML = `
                <strong class="form-error-title">❌ Erreur</strong><br>
                ${errorMessage}
            `;
            formSuccess.classList.add('show', 'form-error-message');
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
        } finally {
            // Re-enable button and restore original text
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            submitButton.classList.remove('btn-loading');
        }
    });
}

// Header scroll effect
let lastScroll = 0;
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.style.boxShadow = '0 2px 8px rgba(61, 60, 83, 0.1)';
    } else {
        header.style.boxShadow = 'none';
    }
    
    lastScroll = currentScroll;
});

// Respect prefers-reduced-motion
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Disable animations
    document.querySelectorAll('.visual-blob, .visual-card').forEach(el => {
        el.style.animation = 'none';
    });
}
