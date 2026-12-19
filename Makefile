.PHONY: test validate run

test:
	claude plugin test .

validate:
	claude plugin validate .

# A session with only this copy of the mod loaded.
run:
	claude --plugin-dir .
