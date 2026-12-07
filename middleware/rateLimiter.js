const requestCounts = {};
const limit = 5;
const windowMS = 60 * 1000;

const rateLimiter = (req, res, next) => {
    const ipAddress = req.ip;
    const currentTime = Date.now();

    if (!requestCounts[ipAddress]) {
        requestCounts[ipAddress] = {
            count: 1,
            startTime: currentTime
        };
    } else {
        const remainingTime = currentTime - requestCounts[ipAddress].startTime;

        if (remainingTime < windowMS) {
            if (requestCounts[ipAddress].count < limit) {
                requestCounts[ipAddress].count++;
            } else {
                return res.status(429).json({
                    message: "Too many requests. Please try again later."
                });
            }
        } else {
            requestCounts[ipAddress] = {
                count: 1,
                startTime: currentTime
            };
        }
    }
    console.log(requestCounts)

    next();
};

export default rateLimiter;