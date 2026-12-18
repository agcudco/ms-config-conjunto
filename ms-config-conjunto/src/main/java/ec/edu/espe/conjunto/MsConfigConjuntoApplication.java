package ec.edu.espe.conjunto;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MsConfigConjuntoApplication {

	public static void main(String[] args) {
		var context = SpringApplication.run(MsConfigConjuntoApplication.class, args);
		// One-shot demo seed container; never exit the normal web application.
		var arguments = java.util.Arrays.asList(args);
		if (arguments.contains("--app.seed.demo.enabled=true") && arguments.contains("--app.seed.demo.exit=true")) System.exit(SpringApplication.exit(context));
	}

}
