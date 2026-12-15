// Every tacho in runtime/sets: a separate module so the runtime core is loaded before them.
import.meta.glob('./runtime/sets/*.js', { eager: true });
