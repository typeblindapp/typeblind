COMPILER=g++
CFLAGS=-std=c++20 -Wall -Wextra -fwrapv -O2 -lm

all:
	$(COMPILER) $(CFLAGS) -o typeblind-check-stats \
		buffer.cpp \
		mmapped_file.cpp \
		stats_data.cpp \
		stats_file_name.cpp \
		stats_result.cpp \
		typeblind-check-stats.cpp
	$(COMPILER) $(CFLAGS) -o typeblind-build-histogram \
		buffer.cpp \
		mmapped_file.cpp \
		stats_data.cpp \
		stats_file_name.cpp \
		stats_result.cpp \
		typeblind-build-histogram.cpp

clean:
	rm typeblind-check-stats typeblind-build-histogram

format:
	find . -iname '*.hpp' -o -iname '*.cpp' | xargs clang-format -i
